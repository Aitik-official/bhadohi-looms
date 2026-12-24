import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { OrderModel } from '@/models/Order';
import { ProductModel } from '@/models/Product';
import { CouponModel } from '@/models/Coupon';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';
import { getCustomerIdFromRequest } from '@/lib/customerAuth';
import { checkRateLimit } from '@/lib/rateLimit';
import { StoreSettingsModel } from '@/models/StoreSettings';
import {
  CommerceConfig,
  CurrencyOption,
  DEFAULT_COMMERCE_CONFIG,
  DEFAULT_CURRENCIES,
  PRODUCTS,
  ProductItem,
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
  title?: unknown;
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
      commerceConfig?: Partial<CommerceConfig>;
    } | null>();
    const configuredCurrencies = settingsDoc?.currencies?.length
      ? settingsDoc.currencies
      : DEFAULT_CURRENCIES;
    const commerce: CommerceConfig = {
      ...DEFAULT_COMMERCE_CONFIG,
      ...(settingsDoc?.commerceConfig || {}),
    };

    if (paymentMethod === 'cod' && !commerce.codEnabled) {
      return NextResponse.json({ error: 'Cash on Delivery is currently disabled.' }, { status: 400 });
    }
    if (paymentMethod === 'upi' && !commerce.upiEnabled) {
      return NextResponse.json({ error: 'UPI payments are currently disabled.' }, { status: 400 });
    }
    if (paymentMethod === 'card' && !commerce.cardEnabled) {
      return NextResponse.json({ error: 'Card payments are currently disabled.' }, { status: 400 });
    }

    const requestedCurrency = typeof body?.currency === 'string' ? body.currency.trim().toUpperCase() : '';
    const activeCurrency =
      configuredCurrencies.find((c: { code: string }) => c.code === requestedCurrency) ||
      configuredCurrencies[0];
    const currency = activeCurrency.code;
    const inrRate =
      configuredCurrencies.find((c: { code: string }) => c.code === 'INR')?.rateFromUsd || 84;
    const dynamicSwatchUsd = commerce.textureSwatchPriceInr / inrRate;
    const dynamicPadUsd = commerce.rugPadPriceInr / inrRate;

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
        const itemLabel =
          typeof item?.title === 'string' && item.title.trim() ? item.title.trim() : productId;
        return NextResponse.json(
          {
            error: `"${itemLabel}" is no longer available in our catalog. Please remove it from your bag and choose a current carpet.`,
          },
          { status: 400 }
        );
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

      if (!isSwatch) {
        if (!product.inStock) {
          return NextResponse.json(
            { error: `${product.title} is currently out of stock` },
            { status: 400 }
          );
        }
        if (typeof product.stockQty === 'number' && product.stockQty < quantity) {
          return NextResponse.json(
            {
              error:
                product.stockQty <= 0
                  ? `${product.title} is currently out of stock`
                  : `Only ${product.stockQty} unit(s) of ${product.title} available`,
            },
            { status: 400 }
          );
        }
      }

      let unitPrice: number;
      if (isSwatch) {
        unitPrice = dynamicSwatchUsd;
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
          unitPrice += dynamicPadUsd;
        }
      }

      const multiplier = activeCurrency.rateFromUsd;
      const convertedPrice =
        multiplier === 1 ? unitPrice : Math.round(unitPrice * multiplier);

      serverSubtotal += convertedPrice * quantity;
      verifiedItems.push({
        productId: product.id,
        title: `${product.title}${isSwatch ? ' (Swatch)' : ''}${includeRugPad ? ' + Carpet Pad' : ''}`,
        color,
        size: isSwatch ? '12×12" Swatch' : size,
        price: convertedPrice,
        quantity,
        image: product.image,
      });
    }

    let discountAmount = 0;
    let appliedPromoCode = '';
    if (promoCode) {
      const couponCount = await CouponModel.countDocuments();
      if (couponCount === 0) {
        await CouponModel.insertMany([
          { code: 'WELCOME10', type: 'percent', value: 10, minSubtotalInr: 0, isActive: true, description: '10% off' },
          { code: 'LOOM500', type: 'flat_inr', value: 500, minSubtotalInr: 2000, isActive: true, description: 'Flat ₹500 off' },
        ]).catch(() => {});
      }
      const coupon = await CouponModel.findOne({ code: promoCode }).lean<{
        _id: unknown;
        code: string;
        type: 'percent' | 'flat_inr';
        value: number;
        minSubtotalInr: number;
        maxUses?: number | null;
        usedCount: number;
        expiresAt?: Date | null;
        isActive: boolean;
      } | null>();
      const subtotalInrEq = (serverSubtotal / activeCurrency.rateFromUsd) * inrRate;
      const notExpired = !coupon?.expiresAt || new Date(coupon.expiresAt).getTime() > Date.now();
      const underUses = !coupon?.maxUses || coupon.usedCount < coupon.maxUses;
      if (
        coupon &&
        coupon.isActive &&
        notExpired &&
        underUses &&
        subtotalInrEq >= (coupon.minSubtotalInr || 0)
      ) {
        const escapedEmail = customerEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const alreadyUsed = await OrderModel.exists({
          promoCode: coupon.code,
          status: { $ne: 'cancelled' },
          $or: [{ userId }, { customerEmail: new RegExp(`^${escapedEmail}$`, 'i') }],
        });
        if (alreadyUsed) {
          return NextResponse.json(
            { error: `Promo code ${coupon.code} can only be used once per customer.` },
            { status: 400 }
          );
        }
        appliedPromoCode = coupon.code;
        discountAmount =
          coupon.type === 'percent'
            ? Math.round((serverSubtotal * coupon.value) / 100)
            : Math.min(serverSubtotal, Math.round((coupon.value / inrRate) * activeCurrency.rateFromUsd));
      }
    }

    const subtotalAfterDiscount = Math.max(0, serverSubtotal - discountAmount);
    const subtotalAfterDiscountInr = (subtotalAfterDiscount / activeCurrency.rateFromUsd) * inrRate;
    const shippingFee =
      commerce.shippingFeeInr > 0 &&
      (commerce.freeShippingThresholdInr <= 0 || subtotalAfterDiscountInr < commerce.freeShippingThresholdInr)
        ? Math.round((commerce.shippingFeeInr / inrRate) * activeCurrency.rateFromUsd)
        : 0;
    const codFee =
      paymentMethod === 'cod' && commerce.codFeeInr > 0
        ? Math.round((commerce.codFeeInr / inrRate) * activeCurrency.rateFromUsd)
        : 0;
    const gstRate = Math.max(0, Number(commerce.gstRatePercent) || 0);
    const taxAmount = gstRate > 0 ? Math.round((subtotalAfterDiscount * gstRate) / 100) : 0;
    const finalTotal = Math.max(0, subtotalAfterDiscount + shippingFee + codFee + taxAmount);

    const order = await OrderModel.create({
      userId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      paymentMethod,
      promoCode: appliedPromoCode,
      discountAmount,
      codFee,
      gstRate,
      taxAmount,
      orderNote,
      items: verifiedItems,
      subtotal: finalTotal,
      currency,
    });

    if (appliedPromoCode) {
      await CouponModel.updateOne({ code: appliedPromoCode }, { $inc: { usedCount: 1 } }).catch(() => {});
    }

    if (dbCount > 0) {
      const qtyByProduct = new Map<string, number>();
      for (const item of rawItems) {
        const isSwatch = Boolean(item?.isSwatch) || item?.size === '12×12" Swatch';
        const pid = typeof item?.productId === 'string' ? item.productId.trim() : '';
        if (!isSwatch && pid) {
          qtyByProduct.set(pid, (qtyByProduct.get(pid) || 0) + Number(item.quantity || 1));
        }
      }
      for (const [pid, qtyBought] of qtyByProduct.entries()) {
        const prod = productMap.get(pid);
        if (prod && typeof prod.stockQty === 'number') {
          const nextStock = Math.max(0, prod.stockQty - qtyBought);
          await ProductModel.updateOne(
            { id: pid },
            { stockQty: nextStock, ...(nextStock <= 0 ? { inStock: false } : {}) }
          ).catch(() => {});
        }
      }
      revalidatePath('/', 'layout');
    }

    return NextResponse.json(
      { ok: true, orderId: String(order._id), total: finalTotal, discountAmount, codFee, taxAmount },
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
    const body = await req.json();
    const orderId = typeof body?.orderId === 'string' ? body.orderId.trim() : '';
    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (body?.status !== undefined) {
      if (typeof body.status !== 'string' || !VALID_ORDER_STATUSES.has(body.status)) {
        return NextResponse.json({ error: 'Invalid order status' }, { status: 400 });
      }
      updates.status = body.status;
    }
    if (typeof body?.courierName === 'string') updates.courierName = body.courierName.trim().slice(0, 120);
    if (typeof body?.trackingNumber === 'string') updates.trackingNumber = body.trackingNumber.trim().slice(0, 120);
    if (typeof body?.trackingUrl === 'string') updates.trackingUrl = body.trackingUrl.trim().slice(0, 400);
    if (typeof body?.adminNote === 'string') updates.adminNote = body.adminNote.trim().slice(0, 1000);
    if (body?.refundStatus === 'none' || body?.refundStatus === 'requested' || body?.refundStatus === 'refunded') {
      updates.refundStatus = body.refundStatus;
    }
    if (typeof body?.refundNote === 'string') updates.refundNote = body.refundNote.trim().slice(0, 500);

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No order updates provided' }, { status: 400 });
    }

    const updated = await OrderModel.findByIdAndUpdate(
      orderId,
      updates,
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
