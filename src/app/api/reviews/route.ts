import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ReviewModel } from '@/models/Review';
import { ProductModel } from '@/models/Product';
import { checkRateLimit } from '@/lib/rateLimit';
import { asTrimmedString } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const productId = req.nextUrl.searchParams.get('productId')?.trim();
    if (!productId) {
      return NextResponse.json({ reviews: [] });
    }
    const reviews = await ReviewModel.find({ productId }).sort({ createdAt: -1 }).lean();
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

    const review = await ReviewModel.create({
      productId,
      authorName,
      rating,
      headline,
      comment,
    });

    const allReviews = await ReviewModel.find({ productId }).select('rating').lean();
    const count = allReviews.length;
    const avg =
      count > 0
        ? Math.round((allReviews.reduce((s, r) => s + Number(r.rating || 5), 0) / count) * 10) / 10
        : 5;

    await ProductModel.findOneAndUpdate(
      { id: productId },
      { reviewCount: count, rating: avg }
    ).catch(() => {});

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit review' },
      { status: 500 }
    );
  }
}
