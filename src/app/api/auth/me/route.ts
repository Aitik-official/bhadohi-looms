import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import { OrderModel } from '@/models/Order';
import { getCustomerIdFromRequest } from '@/lib/customerAuth';
import { asTrimmedString } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const userId = getCustomerIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ user: null, orders: [] });
  }

  try {
    await connectDB();
    const user = await UserModel.findById(userId).select('-passwordHash').lean<{
      _id: unknown;
      name: string;
      email: string;
      phone?: string;
      addresses?: unknown[];
      wishlist?: string[];
    } | null>();
    if (!user) {
      return NextResponse.json({ user: null, orders: [] });
    }
    const orders = await OrderModel.find({
      $or: [{ userId }, { customerEmail: user.email }],
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        addresses: user.addresses || [],
        wishlist: user.wishlist || [],
      },
      orders,
    });
  } catch {
    return NextResponse.json({ user: null, orders: [] });
  }
}

export async function PATCH(req: NextRequest) {
  const userId = getCustomerIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const updates: Record<string, unknown> = {};

    if ('name' in body) {
      const name = asTrimmedString(body.name, 100);
      if (!name) return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
      updates.name = name;
    }
    if ('phone' in body) {
      updates.phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 20) : '';
    }
    if ('addresses' in body && Array.isArray(body.addresses)) {
      updates.addresses = body.addresses;
    }
    if ('wishlist' in body && Array.isArray(body.wishlist)) {
      updates.wishlist = body.wishlist.filter((id: unknown) => typeof id === 'string');
    }

    const updated = await UserModel.findByIdAndUpdate(userId, updates, { new: true })
      .select('-passwordHash')
      .lean<{
        _id: unknown;
        name: string;
        email: string;
        phone?: string;
        addresses?: unknown[];
      } | null>();

    if (!updated) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: String(updated._id),
        name: updated.name,
        email: updated.email,
        phone: updated.phone || '',
        addresses: updated.addresses || [],
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update profile' },
      { status: 500 }
    );
  }
}
