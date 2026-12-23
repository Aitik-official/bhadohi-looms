import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { CustomSizeModel } from '@/models/CustomSize';
import { ProductModel } from '@/models/Product';
import { UserModel } from '@/models/User';
import { PRODUCTS, ProductItem } from '@/data/catalog';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';
import { getCustomerIdFromRequest } from '@/lib/customerAuth';
import { checkRateLimit } from '@/lib/rateLimit';
import { asTrimmedString, isValidEmail, normalizePhone } from '@/lib/validation';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const requests = await CustomSizeModel.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'custom-size', 15, 60_000);
  if (limited) return limited;

  const userId = getCustomerIdFromRequest(req);
  if (!userId) {
    return NextResponse.json(
      { error: 'Please sign in or create an account before submitting a custom carpet enquiry.' },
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
        { error: 'Please sign in with an active account to submit a custom carpet enquiry.' },
        { status: 401 }
      );
    }

    const body = await req.json();

    const productId = asTrimmedString(body?.productId, 100);
    const customerName = asTrimmedString(body?.customerName, 120);
    const customerEmail = isValidEmail(body?.customerEmail)
      ? body.customerEmail.trim().toLowerCase()
      : null;
    const customerPhone = normalizePhone(body?.customerPhone);
    const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';
    const widthFt = Number(body?.widthFt);
    const lengthFt = Number(body?.lengthFt);

    if (!productId || !customerName || !customerEmail || !customerPhone) {
      return NextResponse.json(
        { error: 'Product, customer name, valid email address, and phone number are required' },
        { status: 400 }
      );
    }
    if (
      !Number.isFinite(widthFt) ||
      widthFt < 2 ||
      widthFt > 30 ||
      !Number.isFinite(lengthFt) ||
      lengthFt < 2 ||
      lengthFt > 40
    ) {
      return NextResponse.json(
        { error: 'Width must be 2–30 ft and length must be 2–40 ft' },
        { status: 400 }
      );
    }

    const dbCount = await ProductModel.countDocuments();
    let productTitle = asTrimmedString(body?.productTitle, 140) || 'Bespoke Custom Carpet';
    let estimatedPrice = 0;

    if (productId === 'bespoke-custom') {
      const customEstimate = Number(body?.estimatedPrice);
      const fallbackRate = 850 / 84;
      estimatedPrice =
        Number.isFinite(customEstimate) && customEstimate > 0
          ? customEstimate
          : Math.max(120, Math.round(widthFt * lengthFt * fallbackRate));
    } else {
      const product =
        dbCount > 0
          ? ((await ProductModel.findOne({ id: productId }).lean()) as unknown as ProductItem | null)
          : PRODUCTS.find((p) => p.id === productId) || null;

      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }

      productTitle = product.title;
      const sizeMatch = String(product.size || '').match(
        /(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)/
      );
      const baseSqFt = sizeMatch
        ? Math.max(1, Number(sizeMatch[1]) * Number(sizeMatch[2]))
        : 80;
      const perSqFt = product.price / baseSqFt;
      estimatedPrice = Math.max(20, Number((widthFt * lengthFt * perSqFt).toFixed(4)));
    }

    const created = await CustomSizeModel.create({
      userId,
      productId,
      productTitle,
      widthFt,
      lengthFt,
      estimatedPrice,
      customerName,
      customerEmail,
      customerPhone,
      notes,
    });
    return NextResponse.json({ ok: true, id: String(created._id) }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit custom size request' },
      { status: 500 }
    );
  }
}

const VALID_CUSTOM_SIZE_STATUSES = new Set([
  'pending',
  'quoted',
  'accepted',
  'completed',
  'cancelled',
]);

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const body = await req.json();
    const requestId = typeof body?.requestId === 'string' ? body.requestId.trim() : '';
    if (!requestId) {
      return NextResponse.json({ error: 'requestId is required' }, { status: 400 });
    }
    const updates: Record<string, unknown> = {};
    if (body?.status !== undefined) {
      if (typeof body.status !== 'string' || !VALID_CUSTOM_SIZE_STATUSES.has(body.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      updates.status = body.status;
    }
    if ('finalPrice' in body) {
      if (body.finalPrice === null || body.finalPrice === '') {
        updates.finalPrice = null;
      } else {
        const fp = Number(body.finalPrice);
        if (!Number.isFinite(fp) || fp < 0) {
          return NextResponse.json({ error: 'Invalid finalPrice' }, { status: 400 });
        }
        updates.finalPrice = fp;
      }
    }
    if (typeof body?.leadTime === 'string') updates.leadTime = body.leadTime.trim().slice(0, 120);
    if (typeof body?.cadUrl === 'string') updates.cadUrl = body.cadUrl.trim().slice(0, 500);
    if (typeof body?.adminNote === 'string') updates.adminNote = body.adminNote.trim().slice(0, 1000);

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No fields provided for update' }, { status: 400 });
    }

    const updated = await CustomSizeModel.findByIdAndUpdate(
      requestId,
      updates,
      { new: true }
    ).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Custom size request not found' }, { status: 404 });
    }
    return NextResponse.json({ request: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update custom size request' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Custom quote id is required' }, { status: 400 });
  }
  await connectDB();
  await CustomSizeModel.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
