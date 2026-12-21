import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { OrderModel } from '@/models/Order';
import { checkRateLimit } from '@/lib/rateLimit';
import { isValidEmail } from '@/lib/validation';

interface LeanOrderDoc {
  _id: unknown;
  customerName: string;
  customerEmail: string;
  shippingAddress?: string;
  status: string;
  subtotal: number;
  currency: string;
  paymentMethod?: string;
  promoCode?: string;
  discountAmount?: number;
  codFee?: number;
  gstRate?: number;
  taxAmount?: number;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  refundStatus?: string;
  createdAt: string;
  items: {
    productId?: string;
    title: string;
    size: string;
    color: string;
    quantity: number;
    price: number;
    image?: string;
  }[];
}

export async function GET(req: NextRequest) {
  const limited = checkRateLimit(req, 'track-order', 20, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const rawOrderId = req.nextUrl.searchParams.get('orderId')?.trim() || '';
    const cleanedId = rawOrderId.replace(/^#/, '').trim();
    const email = req.nextUrl.searchParams.get('email')?.trim().toLowerCase() || '';

    if (!cleanedId || !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Valid Order ID and checkout email address are required.' },
        { status: 400 }
      );
    }

    let order: LeanOrderDoc | null = null;

    if (/^[a-f\d]{24}$/i.test(cleanedId)) {
      order = await OrderModel.findById(cleanedId).lean<LeanOrderDoc | null>();
    } else if (/^[a-f\d]{6,12}$/i.test(cleanedId)) {
      // Allow customers to look up using their short 8-char order reference shown in Account
      const userOrders = await OrderModel.find({
        customerEmail: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean<LeanOrderDoc[]>();

      order =
        userOrders.find((o) => String(o._id).toLowerCase().endsWith(cleanedId.toLowerCase())) ||
        null;
    }

    if (!order || order.customerEmail.toLowerCase() !== email) {
      return NextResponse.json(
        { error: 'No matching order found for this Order ID and email address.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      order: {
        id: String(order._id),
        customerName: order.customerName,
        status: order.status,
        subtotal: order.subtotal,
        currency: order.currency,
        paymentMethod: order.paymentMethod || 'cod',
        shippingAddress: order.shippingAddress || '',
        promoCode: order.promoCode || '',
        discountAmount: order.discountAmount || 0,
        codFee: order.codFee || 0,
        gstRate: order.gstRate || 0,
        taxAmount: order.taxAmount || 0,
        courierName: order.courierName || '',
        trackingNumber: order.trackingNumber || '',
        trackingUrl: order.trackingUrl || '',
        refundStatus: order.refundStatus || 'none',
        createdAt: order.createdAt,
        items: order.items,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid Order ID format.' }, { status: 400 });
  }
}
