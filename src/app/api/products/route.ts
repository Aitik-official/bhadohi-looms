import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { ensureSeeded } from '@/lib/seedData';
import { escapeRegex } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded(false);

    const category = req.nextUrl.searchParams.get('category');
    const rawQ = req.nextUrl.searchParams.get('q')?.trim().slice(0, 100) || '';

    const query: Record<string, unknown> = {};
    if (category && category !== 'all') {
      query.categorySlug = category;
    }
    if (rawQ) {
      const safeRegex = escapeRegex(rawQ);
      query.$or = [
        { title: { $regex: safeRegex, $options: 'i' } },
        { category: { $regex: safeRegex, $options: 'i' } },
        { vendor: { $regex: safeRegex, $options: 'i' } },
      ];
    }

    const products = await ProductModel.find(query).lean();
    return NextResponse.json({ products });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load products' },
      { status: 500 }
    );
  }
}
