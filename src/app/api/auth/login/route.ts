import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import {
  CUSTOMER_COOKIE_NAME,
  createCustomerToken,
  verifyPassword,
} from '@/lib/customerAuth';
import { checkRateLimit } from '@/lib/rateLimit';
import { isValidEmail } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'auth-login', 15, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const body = await req.json();
    const email = isValidEmail(body?.email) ? body.email.toLowerCase().trim() : null;
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const user = await UserModel.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    if (user.isDisabled) {
      return NextResponse.json(
        { error: 'This customer account has been disabled. Contact support for assistance.' },
        { status: 403 }
      );
    }

    const token = createCustomerToken(String(user._id));
    const res = NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        addresses: user.addresses || [],
      },
    });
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
      { error: error instanceof Error ? error.message : 'Login failed' },
      { status: 500 }
    );
  }
}
