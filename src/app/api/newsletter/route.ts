import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { NewsletterModel } from '@/models/Newsletter';
import { checkRateLimit } from '@/lib/rateLimit';
import { isValidEmail } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'newsletter', 10, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const body = await req.json();
    if (!isValidEmail(body?.email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }
    const normalized = body.email.toLowerCase().trim();
    await NewsletterModel.findOneAndUpdate(
      { email: normalized },
      { email: normalized },
      { upsert: true }
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to subscribe' },
      { status: 500 }
    );
  }
}
