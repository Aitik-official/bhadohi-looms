import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { OrderModel } from '@/models/Order';
import { ProductModel } from '@/models/Product';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';
import { getCustomerIdFromRequest } from '@/lib/customerAuth';
import { checkRateLimit } from '@/lib/rateLimit';
import { StoreSettingsModel } from '@/models/StoreSettings';
import {
  CurrencyOption,
  DEFAULT_CURRENCIES,
  PRODUCTS,
  ProductItem,
  RUG_PAD_PRICE,
  TEXTURE_SWATCH_PRICE,
  buildDefaultSizes,
} from '@/data/catalog';

const VALID_ORDER_STATUSES = new Set([
  'confirmed',
  'weaving',
  'shipped',
  'delivered',
  'cancelled',
]);

interface IncomingOrderItem {
  productId?: unknown;
  color?: unknown;
  size?: unknown;
  quantity?: unknown;
  includeRugPad?: unknown;
  isSwatch?: unknown;
}

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const orders = await OrderModel.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'orders', 15, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const body = await req.json();

    const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : '';
    const customerEmail = typeof body?.customerEmail === 'string' ? body.customerEmail.trim() : '';
    const customerPhone = typeof body?.customerPhone === 'string' ? body.customerPhone.trim().slice(0, 25) : '';
    const shippingAddress =
      typeof body?.shippingAddress === 'string' ? body.shippingAddress.trim() : '';
    const paymentMethod =
      body?.paymentMethod === 'upi' || body?.paymentMethod === 'card' ? body.paymentMethod : 'cod';
    const promoCode =
      typeof body?.promoCode === 'string' ? body.promoCode.trim().toUpperCase() : '';
    const orderNote =
      typeof body?.orderNote === 'string' ? body.orderNote.trim().slice(0, 500) : '';
    const userId = getCustomerIdFromRequest(req);
    if (!userId) {
      return NextResponse.json(
        { error: 'Please sign in or create an account before placing an order.' },
        { status: 401 }
      );
    }

    const settingsDoc = await StoreSettingsModel.findOne({ key: 'default' }).lean<{
      currencies?: CurrencyOption[];
    } | null>();
    const configuredCurrencies = settingsDoc?.currencies?.length
      ? settingsDoc.currencies
      : DEFAULT_CURRENCIES;
    const requestedCurrency = typeof body?.currency === 'string' ? body.currency.trim().toUpperCase() : '';
    const activeCurrency =
      configuredCurrencies.find((c: { code: string }) => c.code === requestedCurrency) ||
      configuredCurrencies[0];
    const currency = activeCurrency.code;

    if (!customerName || !customerEmail || !shippingAddress) {
      return NextResponse.json(
        { error: 'Customer name, email, and shipping address are required' },
        { status: 400 }
      );
    }

    const rawItems: IncomingOrderItem[] = Array.isArray(body?.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json({ error: 'Order must contain at least one item' }, { status: 400 });
    }

    const productIds = Array.from(
      new Set(
        rawItems
          .map((it) => (typeof it?.productId === 'string' ? it.productId.trim() : ''))
          .filter(Boolean)
      )
    );
    if (productIds.length === 0) {
      return NextResponse.json({ error: 'Invalid product IDs' }, { status: 400 });
    }

    const dbCount = await ProductModel.countDocuments();
    const productMap = new Map<string, ProductItem>();
    if (dbCount > 0) {
      const dbProducts = (await ProductModel.find({
        id: { $in: productIds },
      }).lean()) as unknown as ProductItem[];
      for (const p of dbProducts) productMap.set(p.id, p);
    } else {
      for (const p of PRODUCTS) {
        if (productIds.includes(p.id)) productMap.set(p.id, p);
      }
    }

    let serverSubtotal = 0;
    const verifiedItems = [];

    for (const item of rawItems) {
      const productId = typeof item?.productId === 'string' ? item.productId.trim() : '';
      const product = productMap.get(productId);
      if (!product) {
        return NextResponse.json({ error: `Product not found: ${productId}` }, { status: 400 });
      }

      const quantity = Number(item?.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        return NextResponse.json(
          { error: `Invalid quantity for ${product.title}` },
          { status: 400 }
        );
      }

      const isSwatch = Boolean(item?.isSwatch) || item?.size === '12×12" Swatch';
      const includeRugPad = !isSwatch && Boolean(item?.includeRugPad);
      const size = typeof item?.size === 'string' && item.size.trim() ? item.size.trim() : product.size;
      const color =
        typeof item?.color === 'string' && item.color.trim()
          ? item.color.trim()
          : product.colors[0] || 'Brown';

      if (!isSwatch && !product.inStock) {
        return NextResponse.json(
          { error: `${product.title} is currently out of stock` },
          { status: 400 }
        );
      }

      let unitPrice: number;
      if (isSwatch) {
        unitPrice = TEXTURE_SWATCH_PRICE;
      } else {
        const sizeVariants =
          product.sizes && product.sizes.length > 0
            ? product.sizes
            : buildDefaultSizes(product.price, product.compareAtPrice);
        const matchedVariant = sizeVariants.find((s) => s.label === size);
        if (matchedVariant) {
          unitPrice = matchedVariant.price;
        } else if (size === product.size) {
          unitPrice = product.price;
        } else {
          return NextResponse.json(
            { error: `Invalid size "${size}" for ${product.title}` },
            { status: 400 }
          );
        }
        if (includeRugPad) {
          unitPrice += RUG_PAD_PRICE;
        }
      }

      const multiplier = activeCurrency.rateFromUsd;
      const convertedPrice =
        multiplier === 1 ? unitPrice : Math.round(unitPrice * multiplier);

      serverSubtotal += convertedPrice * quantity;
      verifiedItems.push({
        productId: product.id,
        title: `${product.title}${isSwatch ? ' (Swatch)' : ''}${includeRugPad ? ' + Rug Pad' : ''}`,
        color,
        size: isSwatch ? '12×12" Swatch' : size,
        price: convertedPrice,
        quantity,
        image: product.image,
      });
    }

    const inrRate =
      configuredCurrencies.find((c: { code: string }) => c.code === 'INR')?.rateFromUsd || 84;
    let discountAmount = 0;
    if (promoCode === 'WELCOME10') {
      discountAmount = Math.round(serverSubtotal * 0.1);
    } else if (promoCode === 'LOOM500') {
      discountAmount = Math.min(serverSubtotal, Math.round((500 / inrRate) * activeCurrency.rateFromUsd));
    }
    const codFee = paymentMethod === 'cod' ? Math.round((50 / inrRate) * activeCurrency.rateFromUsd) : 0;
    const finalTotal = Math.max(0, serverSubtotal - discountAmount + codFee);

    const order = await OrderModel.create({
      userId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      paymentMethod,
      promoCode: discountAmount > 0 ? promoCode : '',
      discountAmount,
      orderNote,
      items: verifiedItems,
      subtotal: finalTotal,
      currency,
    });
    return NextResponse.json(
      { ok: true, orderId: String(order._id), total: finalTotal, discountAmount, codFee },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create order' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const { orderId, status } = await req.json();
    if (typeof orderId !== 'string' || !orderId.trim()) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }
    if (typeof status !== 'string' || !VALID_ORDER_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Invalid order status' }, { status: 400 });
    }
    const updated = await OrderModel.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    ).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update order' },
      { status: 500 }
    );
  }
}
