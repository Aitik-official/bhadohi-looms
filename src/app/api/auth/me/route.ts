import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import { OrderModel } from '@/models/Order';
import { CustomSizeModel } from '@/models/CustomSize';
import { ContactModel } from '@/models/Contact';
import {
  CUSTOMER_COOKIE_NAME,
  getCustomerIdFromRequest,
  hashPassword,
  verifyPassword,
} from '@/lib/customerAuth';
import { asTrimmedString, isValidEmail } from '@/lib/validation';

interface LeanPreferences {
  orderUpdatesSms?: boolean;
  orderUpdatesWhatsapp?: boolean;
  newsletter?: boolean;
  customLoomAlerts?: boolean;
}

interface LeanUserDoc {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  alternatePhone?: string;
  companyName?: string;
  gstin?: string;
  preferredContact?: 'whatsapp' | 'email' | 'phone';
  preferredRoomStyle?: string;
  preferredCurrency?: string;
  preferences?: LeanPreferences;
  passwordHash?: string;
  addresses?: unknown[];
  wishlist?: string[];
  isDisabled?: boolean;
  createdAt?: string | Date;
}

function serializeUser(user: LeanUserDoc) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    alternatePhone: user.alternatePhone || '',
    companyName: user.companyName || '',
    gstin: user.gstin || '',
    preferredContact: user.preferredContact || 'whatsapp',
    preferredRoomStyle: user.preferredRoomStyle || '',
    preferredCurrency: user.preferredCurrency || 'INR',
    preferences: {
      orderUpdatesSms: user.preferences?.orderUpdatesSms ?? true,
      orderUpdatesWhatsapp: user.preferences?.orderUpdatesWhatsapp ?? true,
      newsletter: user.preferences?.newsletter ?? false,
      customLoomAlerts: user.preferences?.customLoomAlerts ?? true,
    },
    createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : undefined,
    addresses: user.addresses || [],
    wishlist: user.wishlist || [],
  };
}

export async function GET(req: NextRequest) {
  const userId = getCustomerIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ user: null, orders: [], customRequests: [], inquiries: [] });
  }

  try {
    await connectDB();
    const user = await UserModel.findById(userId)
      .select('-passwordHash')
      .lean<LeanUserDoc | null>();
    if (!user || user.isDisabled) {
      return NextResponse.json({ user: null, orders: [], customRequests: [], inquiries: [] });
    }

    const escapedEmail = user.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const emailMatcher = new RegExp(`^${escapedEmail}$`, 'i');

    const [orders, customRequests, inquiries] = await Promise.all([
      OrderModel.find({
        $or: [{ userId }, { customerEmail: user.email }],
      })
        .sort({ createdAt: -1 })
        .lean(),
      CustomSizeModel.find({
        $or: [{ userId }, { customerEmail: emailMatcher }],
      })
        .sort({ createdAt: -1 })
        .lean(),
      ContactModel.find({
        $or: [{ userId }, { email: emailMatcher }],
      })
        .select('_id name email phone message status createdAt')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return NextResponse.json({
      user: serializeUser(user),
      orders,
      customRequests,
      inquiries,
    });
  } catch {
    return NextResponse.json({ user: null, orders: [], customRequests: [], inquiries: [] });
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

    // Password change branch
    if (body?.action === 'change-password') {
      const currentPassword =
        typeof body.currentPassword === 'string' ? body.currentPassword : '';
      const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
      if (!currentPassword || newPassword.length < 6 || newPassword.length > 100) {
        return NextResponse.json(
          { error: 'Current password and a new password (6–100 chars) are required.' },
          { status: 400 }
        );
      }
      const existing = await UserModel.findById(userId).lean<LeanUserDoc | null>();
      if (!existing || !existing.passwordHash) {
        return NextResponse.json({ error: 'Account not found' }, { status: 404 });
      }
      if (!verifyPassword(currentPassword, existing.passwordHash)) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }
      await UserModel.findByIdAndUpdate(userId, {
        passwordHash: hashPassword(newPassword),
      });
      return NextResponse.json({ ok: true, message: 'Password updated successfully.' });
    }

    const updates: Record<string, unknown> = {};

    // Verified email change
    if ('email' in body && typeof body.email === 'string') {
      const nextEmail = isValidEmail(body.email) ? body.email.toLowerCase().trim() : null;
      const currentPassword =
        typeof body.currentPassword === 'string' ? body.currentPassword : '';
      if (!nextEmail) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      }
      const existingUser = await UserModel.findById(userId).lean<LeanUserDoc | null>();
      if (!existingUser || !existingUser.passwordHash) {
        return NextResponse.json({ error: 'Account not found' }, { status: 404 });
      }
      if (nextEmail !== existingUser.email) {
        if (!currentPassword || !verifyPassword(currentPassword, existingUser.passwordHash)) {
          return NextResponse.json(
            { error: 'Please confirm your current password to change email.' },
            { status: 400 }
          );
        }
        const collision = await UserModel.findOne({ email: nextEmail, _id: { $ne: userId } }).lean();
        if (collision) {
          return NextResponse.json(
            { error: 'Another account is already using this email address.' },
            { status: 409 }
          );
        }
        updates.email = nextEmail;
      }
    }

    if ('name' in body) {
      const name = asTrimmedString(body.name, 100);
      if (!name) return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
      updates.name = name;
    }
    if ('phone' in body) {
      updates.phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 20) : '';
    }
    if ('alternatePhone' in body) {
      updates.alternatePhone =
        typeof body.alternatePhone === 'string' ? body.alternatePhone.trim().slice(0, 20) : '';
    }
    if ('companyName' in body) {
      updates.companyName =
        typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 120) : '';
    }
    if ('gstin' in body) {
      updates.gstin =
        typeof body.gstin === 'string' ? body.gstin.trim().toUpperCase().slice(0, 20) : '';
    }
    if ('preferredContact' in body) {
      const pc = body.preferredContact;
      if (pc === 'whatsapp' || pc === 'email' || pc === 'phone') {
        updates.preferredContact = pc;
      }
    }
    if ('preferredRoomStyle' in body) {
      updates.preferredRoomStyle =
        typeof body.preferredRoomStyle === 'string'
          ? body.preferredRoomStyle.trim().slice(0, 80)
          : '';
    }
    if ('preferredCurrency' in body) {
      updates.preferredCurrency =
        typeof body.preferredCurrency === 'string'
          ? body.preferredCurrency.trim().toUpperCase().slice(0, 8)
          : 'INR';
    }
    if ('preferences' in body && body.preferences && typeof body.preferences === 'object') {
      const p = body.preferences as LeanPreferences;
      updates.preferences = {
        orderUpdatesSms: Boolean(p.orderUpdatesSms),
        orderUpdatesWhatsapp: Boolean(p.orderUpdatesWhatsapp),
        newsletter: Boolean(p.newsletter),
        customLoomAlerts: Boolean(p.customLoomAlerts),
      };
    }
    if ('addresses' in body && Array.isArray(body.addresses)) {
      updates.addresses = body.addresses;
    }
    if ('wishlist' in body && Array.isArray(body.wishlist)) {
      updates.wishlist = body.wishlist.filter((id: unknown) => typeof id === 'string');
    }

    const updated = await UserModel.findByIdAndUpdate(userId, updates, { new: true })
      .select('-passwordHash')
      .lean<LeanUserDoc | null>();

    if (!updated) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      user: serializeUser(updated),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update profile' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const userId = getCustomerIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));
    const password = typeof body?.password === 'string' ? body.password : '';
    const existing = await UserModel.findById(userId).lean<LeanUserDoc | null>();
    if (!existing || !existing.passwordHash) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }
    if (!password || !verifyPassword(password, existing.passwordHash)) {
      return NextResponse.json(
        { error: 'Please enter your current password to confirm account deletion.' },
        { status: 400 }
      );
    }

    await UserModel.findByIdAndDelete(userId);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CUSTOMER_COOKIE_NAME, '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return res;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete account' },
      { status: 500 }
    );
  }
}
