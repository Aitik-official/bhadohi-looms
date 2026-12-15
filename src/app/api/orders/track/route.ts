import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { OrderModel } from '@/models/Order';
import { checkRateLimit } from '@/lib/rateLimit';
import { isValidEmail } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const limited = checkRateLimit(req, 'track-order', 20, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const orderId = req.nextUrl.searchParams.get('orderId')?.trim() || '';
    const email = req.nextUrl.searchParams.get('email')?.trim().toLowerCase() || '';

    if (!orderId || !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Valid Order ID and email address are required' },
        { status: 400 }
      );
    }

    const order = await OrderModel.findById(orderId).lean<{
      _id: unknown;
      customerName: string;
      customerEmail: string;
      status: string;
      subtotal: number;
      currency: string;
      paymentMethod?: string;
      createdAt: string;
      items: { title: string; size: string; color: string; quantity: number; price: number }[];
    } | null>();

    if (!order || order.customerEmail.toLowerCase() !== email) {
      return NextResponse.json({ error: 'Order not found for this email' }, { status: 404 });
    }

    return NextResponse.json({
      order: {
        id: String(order._id),
        customerName: order.customerName,
        status: order.status,
        subtotal: order.subtotal,
        currency: order.currency,
        paymentMethod: order.paymentMethod || 'cod',
        createdAt: order.createdAt,
        items: order.items,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid Order ID' }, { status: 400 });
  }
}
