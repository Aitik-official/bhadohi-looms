import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const customers = await UserModel.find()
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ customers });
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const body = await req.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Customer id is required' }, { status: 400 });
    }
    const updates: Record<string, unknown> = {};
    if (typeof body?.isDisabled === 'boolean') updates.isDisabled = body.isDisabled;
    if (typeof body?.adminNote === 'string') updates.adminNote = body.adminNote.trim().slice(0, 1000);

    const updated = await UserModel.findByIdAndUpdate(id, updates, { new: true })
      .select('-passwordHash')
      .lean();
    if (!updated) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }
    return NextResponse.json({ customer: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update customer' },
      { status: 500 }
    );
  }
}
