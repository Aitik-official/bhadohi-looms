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
