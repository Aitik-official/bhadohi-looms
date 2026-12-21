import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ContactModel } from '@/models/Contact';
import { UserModel } from '@/models/User';
import { getCustomerIdFromRequest } from '@/lib/customerAuth';
import { checkRateLimit } from '@/lib/rateLimit';
import { asTrimmedString, isValidEmail, normalizePhone } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'contact', 10, 60_000);
  if (limited) return limited;

  const userId = getCustomerIdFromRequest(req);
  if (!userId) {
    return NextResponse.json(
      { error: 'Please sign in or create an account before submitting an enquiry.' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const activeUser = await UserModel.findById(userId).select('_id isDisabled').lean<{
      _id: unknown;
      isDisabled?: boolean;
    } | null>();
    if (!activeUser || activeUser.isDisabled) {
      return NextResponse.json(
        { error: 'Please sign in with an active account to submit an enquiry.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const name = asTrimmedString(body?.name, 120);
    const email = isValidEmail(body?.email) ? body.email.trim().toLowerCase() : null;
    const phone = normalizePhone(body?.phone);
    const message = asTrimmedString(body?.message, 2000);

    if (!name || !email || !phone || !message) {
      return NextResponse.json(
        { error: 'Valid name, email address, phone number, and message are required' },
        { status: 400 }
      );
    }
    await ContactModel.create({ userId, name, email, phone, message });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit message' },
      { status: 500 }
    );
  }
}
