import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ContactModel } from '@/models/Contact';
import { NewsletterModel } from '@/models/Newsletter';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const [contacts, subscribers] = await Promise.all([
    ContactModel.find().sort({ createdAt: -1 }).lean(),
    NewsletterModel.find().sort({ createdAt: -1 }).lean(),
  ]);
  return NextResponse.json({ contacts, subscribers });
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const body = await req.json();
  const id = typeof body?.id === 'string' ? body.id.trim() : '';
  const status = typeof body?.status === 'string' ? body.status.trim() : '';
  if (!id || !['pending', 'in-review', 'resolved'].includes(status)) {
    return NextResponse.json({ error: 'Valid id and status are required' }, { status: 400 });
  }
  const updated = await ContactModel.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true }
  ).lean();
  if (!updated) {
    return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
  }
  return NextResponse.json({ contact: updated });
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Contact id is required' }, { status: 400 });
  }
  await connectDB();
  await ContactModel.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
