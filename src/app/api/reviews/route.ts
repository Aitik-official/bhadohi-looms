import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { ReviewModel } from '@/models/Review';
import { ProductModel } from '@/models/Product';
import { StoreSettingsModel } from '@/models/StoreSettings';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';
import { checkRateLimit } from '@/lib/rateLimit';
import { asTrimmedString } from '@/lib/validation';

async function recalcProductReviewStats(productId: string) {
  const approved = await ReviewModel.find({
    productId,
    $or: [{ status: 'approved' }, { status: { $exists: false } }],
  })
    .select('rating')
    .lean();
  const count = approved.length;
  const avg =
    count > 0
      ? Math.round((approved.reduce((s, r) => s + Number(r.rating || 5), 0) / count) * 10) / 10
      : 5;

  await ProductModel.findOneAndUpdate({ id: productId }, { reviewCount: count, rating: avg }).catch(
    () => {}
  );
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    if (req.nextUrl.searchParams.get('all') === '1') {
      if (!isAdminRequest(req)) return unauthorizedResponse();
      const reviews = await ReviewModel.find().sort({ createdAt: -1 }).lean();
      return NextResponse.json({ reviews });
    }
    const productId = req.nextUrl.searchParams.get('productId')?.trim();
    if (!productId) {
      return NextResponse.json({ reviews: [] });
    }
    const reviews = await ReviewModel.find({
      productId,
      $or: [{ status: 'approved' }, { status: { $exists: false } }],
    })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, 'reviews', 10, 60_000);
  if (limited) return limited;

  try {
    await connectDB();
    const body = await req.json();
    const productId = asTrimmedString(body?.productId, 100);
    const authorName = asTrimmedString(body?.authorName, 80);
    const headline = typeof body?.headline === 'string' ? body.headline.trim().slice(0, 120) : '';
    const comment = asTrimmedString(body?.comment, 1000);
    const rating = Number(body?.rating);

    if (!productId || !authorName || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Valid productId, name, rating (1-5), and comment are required' },
        { status: 400 }
      );
    }

    const settingsDoc = await StoreSettingsModel.findOne({ key: 'default' }).lean<{
      commerceConfig?: { requireReviewApproval?: boolean };
    } | null>();
    const initialStatus = settingsDoc?.commerceConfig?.requireReviewApproval ? 'pending' : 'approved';

    const review = await ReviewModel.create({
      productId,
      authorName,
      rating,
      headline,
      comment,
      status: initialStatus,
    });

    await recalcProductReviewStats(productId);
    revalidatePath('/', 'layout');

    return NextResponse.json({ review, status: initialStatus }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit review' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();
  try {
    await connectDB();
    const body = await req.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Review id is required' }, { status: 400 });
    }
    const updates: Record<string, unknown> = {};
    if (body?.status === 'approved' || body?.status === 'pending' || body?.status === 'hidden') {
      updates.status = body.status;
    }
    if ('adminReply' in body && typeof body.adminReply === 'string') {
      updates.adminReply = body.adminReply.trim().slice(0, 1000);
      updates.repliedAt = updates.adminReply ? new Date() : null;
    }
    const updated = await ReviewModel.findByIdAndUpdate(id, updates, { new: true }).lean<{
      productId: string;
    } | null>();
    if (!updated) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }
    await recalcProductReviewStats(updated.productId);
    revalidatePath('/', 'layout');
    return NextResponse.json({ review: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update review' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Review id is required' }, { status: 400 });
  await connectDB();
  const removed = await ReviewModel.findByIdAndDelete(id).lean<{ productId: string } | null>();
  if (removed?.productId) {
    await recalcProductReviewStats(removed.productId);
    revalidatePath('/', 'layout');
  }
  return NextResponse.json({ ok: true });
}
