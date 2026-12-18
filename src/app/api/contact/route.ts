import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ContactModel } from '@/models/Contact';
import { checkRateLimit } from '@/lib/rateLimit';
import { asTrimmedString, isValidEmail } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'contact', 10, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const body = await req.json();
    const name = asTrimmedString(body?.name, 120);
    const email = isValidEmail(body?.email) ? body.email.trim().toLowerCase() : null;
    const message = asTrimmedString(body?.message, 2000);

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Valid name, email, and message are required' }, { status: 400 });
    }
    await ContactModel.create({ name, email, message });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit message' },
      { status: 500 }
    );
  }
}
