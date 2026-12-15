import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import {
  CUSTOMER_COOKIE_NAME,
  createCustomerToken,
  hashPassword,
} from '@/lib/customerAuth';
import { checkRateLimit } from '@/lib/rateLimit';
import { asTrimmedString, isValidEmail } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'auth-signup', 10, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const body = await req.json();
    const name = asTrimmedString(body?.name, 100);
    const email = isValidEmail(body?.email) ? body.email.toLowerCase().trim() : null;
    const phone = typeof body?.phone === 'string' ? body.phone.trim().slice(0, 20) : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!name || !email) {
      return NextResponse.json({ error: 'Valid name and email are required' }, { status: 400 });
    }
    if (password.length < 6 || password.length > 100) {
      return NextResponse.json(
        { error: 'Password must be between 6 and 100 characters' },
        { status: 400 }
      );
    }

    const existing = await UserModel.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
    }

    const user = await UserModel.create({
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
    });

    const token = createCustomerToken(String(user._id));
    const res = NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          phone: user.phone,
          addresses: user.addresses || [],
        },
      },
      { status: 201 }
    );
    res.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Signup failed' },
      { status: 500 }
    );
  }
}
