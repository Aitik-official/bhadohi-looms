import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { CouponModel } from '@/models/Coupon';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

async function ensureSeededCoupons() {
  const count = await CouponModel.countDocuments();
  if (count === 0) {
    await CouponModel.insertMany([
      {
        code: 'WELCOME10',
        type: 'percent',
        value: 10,
        minSubtotalInr: 0,
        isActive: true,
        description: '10% off your handcrafted carpet order',
      },
      {
        code: 'LOOM500',
        type: 'flat_inr',
        value: 500,
        minSubtotalInr: 2000,
        isActive: true,
        description: 'Flat ₹500 off orders above ₹2,000',
      },
    ]).catch(() => {});
  }
}

export async function GET(req: NextRequest) {
  await connectDB();
  await ensureSeededCoupons();

  if (req.nextUrl.searchParams.get('active') === '1') {
    const now = new Date();
    const coupons = await CouponModel.find({
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    })
      .select('code type value minSubtotalInr description -_id')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ coupons });
  }

  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  const coupons = await CouponModel.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();
  try {
    await connectDB();
    const body = await req.json();
    const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase().replace(/\s+/g, '') : '';
    const type = body?.type === 'flat_inr' ? 'flat_inr' : 'percent';
    const value = Number(body?.value);
    const minSubtotalInr = Math.max(0, Number(body?.minSubtotalInr) || 0);
    const maxUses = body?.maxUses ? Math.max(1, Math.floor(Number(body.maxUses))) : null;
    const expiresAt = body?.expiresAt ? new Date(body.expiresAt) : null;
    const description = typeof body?.description === 'string' ? body.description.trim() : '';

    if (!code || code.length > 30 || !Number.isFinite(value) || value <= 0) {
      return NextResponse.json({ error: 'Valid code and positive discount value are required' }, { status: 400 });
    }
    if (type === 'percent' && value > 95) {
      return NextResponse.json({ error: 'Percentage discount cannot exceed 95%' }, { status: 400 });
    }

    const exists = await CouponModel.findOne({ code }).lean();
    if (exists) {
      return NextResponse.json({ error: `Coupon "${code}" already exists` }, { status: 400 });
    }

    const coupon = await CouponModel.create({
      code,
      type,
      value,
      minSubtotalInr,
      maxUses,
      expiresAt: expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
      isActive: body?.isActive !== false,
      description,
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create coupon' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();
  try {
    await connectDB();
    const body = await req.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Coupon id is required' }, { status: 400 });
    }
    const updates: Record<string, unknown> = {};
    if (typeof body?.isActive === 'boolean') updates.isActive = body.isActive;
    if (body?.type === 'percent' || body?.type === 'flat_inr') updates.type = body.type;
    if (body?.value !== undefined && Number.isFinite(Number(body.value)) && Number(body.value) > 0) {
      updates.value = Number(body.value);
    }
    if (body?.minSubtotalInr !== undefined) {
      updates.minSubtotalInr = Math.max(0, Number(body.minSubtotalInr) || 0);
    }
    if ('maxUses' in body) {
      updates.maxUses = body.maxUses ? Math.max(1, Math.floor(Number(body.maxUses))) : null;
    }
    if ('expiresAt' in body) {
      const dt = body.expiresAt ? new Date(body.expiresAt) : null;
      updates.expiresAt = dt && !Number.isNaN(dt.getTime()) ? dt : null;
    }
    if (typeof body?.description === 'string') updates.description = body.description.trim();

    const updated = await CouponModel.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    }
    return NextResponse.json({ coupon: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update coupon' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Coupon id is required' }, { status: 400 });
  await connectDB();
  await CouponModel.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
