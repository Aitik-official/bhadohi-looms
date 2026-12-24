import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { CouponModel } from '@/models/Coupon';
import { OrderModel } from '@/models/Order';
import { StoreSettingsModel } from '@/models/StoreSettings';
import { CurrencyOption, DEFAULT_CURRENCIES } from '@/data/catalog';
import { getCustomerIdFromRequest } from '@/lib/customerAuth';
import { checkRateLimit } from '@/lib/rateLimit';

interface LeanCoupon {
  _id: unknown;
  code: string;
  type: 'percent' | 'flat_inr';
  value: number;
  minSubtotalInr: number;
  maxUses?: number | null;
  usedCount: number;
  expiresAt?: Date | null;
  isActive: boolean;
  description?: string;
}

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'coupon-validate', 30, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const body = await req.json();
    const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
    const subtotalBaseUsd = Math.max(0, Number(body?.subtotalBaseUsd) || 0);

    if (!code) {
      return NextResponse.json({ error: 'Enter a promo code.' }, { status: 400 });
    }

    const coupon = await CouponModel.findOne({ code }).lean<LeanCoupon | null>();
    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: 'Invalid or inactive promo code.' }, { status: 404 });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= Date.now()) {
      return NextResponse.json({ error: 'This promo code has expired.' }, { status: 400 });
    }
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: 'This promo code has reached its redemption limit.' }, { status: 400 });
    }

    const userId = getCustomerIdFromRequest(req);
    const emailRaw = typeof body?.customerEmail === 'string' ? body.customerEmail.trim().toLowerCase() : '';
    const matchClauses: Record<string, unknown>[] = [];
    if (userId) matchClauses.push({ userId });
    if (emailRaw) {
      matchClauses.push({
        customerEmail: new RegExp(`^${emailRaw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      });
    }
    if (matchClauses.length > 0) {
      const alreadyUsed = await OrderModel.exists({
        promoCode: coupon.code,
        status: { $ne: 'cancelled' },
        $or: matchClauses,
      });
      if (alreadyUsed) {
        return NextResponse.json(
          { error: `You have already used promo code ${coupon.code}.` },
          { status: 400 }
        );
      }
    }

    const settingsDoc = await StoreSettingsModel.findOne({ key: 'default' }).lean<{
      currencies?: CurrencyOption[];
    } | null>();
    const currencies = settingsDoc?.currencies?.length ? settingsDoc.currencies : DEFAULT_CURRENCIES;
    const inrRate = currencies.find((c) => c.code === 'INR')?.rateFromUsd || 84;
    const subtotalInr = subtotalBaseUsd * inrRate;

    if (coupon.minSubtotalInr > 0 && subtotalInr < coupon.minSubtotalInr) {
      return NextResponse.json(
        {
          error: `Minimum bag subtotal of ₹${coupon.minSubtotalInr.toLocaleString('en-IN')} required for ${coupon.code}.`,
        },
        { status: 400 }
      );
    }

    const discountBaseUsd =
      coupon.type === 'percent'
        ? (subtotalBaseUsd * coupon.value) / 100
        : Math.min(subtotalBaseUsd, coupon.value / inrRate);

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discountBaseUsd,
      description: coupon.description || '',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to validate promo code.' }, { status: 500 });
  }
}
