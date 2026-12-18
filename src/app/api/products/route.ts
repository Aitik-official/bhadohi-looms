import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { CategoryModel } from '@/models/Category';
import { ensureSeeded } from '@/lib/seedData';
import { escapeRegex } from '@/lib/validation';
import { PRODUCT_CARD_PROJECTION } from '@/lib/catalogQueries';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded(false);

    const category = req.nextUrl.searchParams.get('category');
    const rawQ = req.nextUrl.searchParams.get('q')?.trim().slice(0, 100) || '';
    const rawIds = req.nextUrl.searchParams.get('ids')?.trim() || '';

    const andClauses: Record<string, unknown>[] = [];
    if (rawIds) {
      const idList = rawIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 50);
      if (idList.length > 0) {
        andClauses.push({ id: { $in: idList } });
      }
    }
    if (category && category !== 'all') {
      const childCats = await CategoryModel.find({ parentSlug: category })
        .select('slug')
        .lean<{ slug: string }[]>();
      const slugs = [category, ...childCats.map((c) => c.slug)];
      andClauses.push({
        $or: [{ categorySlug: { $in: slugs } }, { categorySlugs: { $in: slugs } }],
      });
    }
    if (rawQ) {
      const safeRegex = escapeRegex(rawQ);
      andClauses.push({
        $or: [
          { title: { $regex: safeRegex, $options: 'i' } },
          { category: { $regex: safeRegex, $options: 'i' } },
          { vendor: { $regex: safeRegex, $options: 'i' } },
          { tags: { $regex: safeRegex, $options: 'i' } },
          { material: { $regex: safeRegex, $options: 'i' } },
          { weave: { $regex: safeRegex, $options: 'i' } },
        ],
      });
    }

    const query = andClauses.length > 0 ? { $and: andClauses } : {};
    const products = await ProductModel.find(query, PRODUCT_CARD_PROJECTION).lean();
    return NextResponse.json({ products });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load products' },
      { status: 500 }
    );
  }
}
