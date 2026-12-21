import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const { id } = await params;
    const raw = await req.json();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    const unsets: Record<string, 1> = {};
    const requiredStringFields = [
      'title',
      'vendor',
      'category',
      'categorySlug',
      'size',
      'material',
      'weave',
      'room',
      'image',
      'flatLayImage',
      'macroImage',
    ];
    for (const key of requiredStringFields) {
      if (key in raw) {
        if (typeof raw[key] !== 'string' || !raw[key].trim()) {
          return NextResponse.json({ error: `Invalid value for ${key}` }, { status: 400 });
        }
        updates[key] = raw[key].trim();
      }
    }

    const optionalStringFields = [
      'psft',
      'texture',
      'pileThickness',
      'careInstructions',
      'shippingDetails',
      'additionalInfo',
    ];
    for (const key of optionalStringFields) {
      if (key in raw) {
        if (raw[key] === null || (typeof raw[key] === 'string' && !raw[key].trim())) {
          unsets[key] = 1;
        } else if (typeof raw[key] === 'string') {
          updates[key] = raw[key].trim();
        } else {
          return NextResponse.json({ error: `Invalid value for ${key}` }, { status: 400 });
        }
      }
    }

    if ('price' in raw) {
      const num = Number(raw.price);
      if (!Number.isFinite(num) || num <= 0) {
        return NextResponse.json({ error: 'Invalid numeric value for price' }, { status: 400 });
      }
      updates.price = num;
    }

    const optionalNumberFields = ['compareAtPrice', 'discountPercent', 'stockQty', 'lowStockThreshold'];
    for (const key of optionalNumberFields) {
      if (key in raw) {
        if (raw[key] === null || raw[key] === '') {
          unsets[key] = 1;
        } else {
          const num = Number(raw[key]);
          if (!Number.isFinite(num) || num < 0) {
            return NextResponse.json({ error: `Invalid numeric value for ${key}` }, { status: 400 });
          }
          if (num === 0 && (key === 'compareAtPrice' || key === 'discountPercent')) {
            unsets[key] = 1;
          } else {
            updates[key] = key === 'stockQty' || key === 'lowStockThreshold' ? Math.floor(num) : num;
          }
        }
      }
    }

    const boolFields = ['inStock', 'isFeatured', 'isTrending'];
    for (const key of boolFields) {
      if (key in raw) {
        if (typeof raw[key] !== 'boolean') {
          return NextResponse.json({ error: `Invalid boolean value for ${key}` }, { status: 400 });
        }
        updates[key] = raw[key];
      }
    }

    const stringArrayFields = ['colors', 'gallery', 'description', 'categorySlugs', 'tags', 'highlights'];
    for (const key of stringArrayFields) {
      if (key in raw) {
        if (!Array.isArray(raw[key]) || !raw[key].every((v: unknown) => typeof v === 'string')) {
          return NextResponse.json({ error: `Invalid array value for ${key}` }, { status: 400 });
        }
        updates[key] = raw[key];
      }
    }

    if ('sizes' in raw) {
      if (!Array.isArray(raw.sizes)) {
        return NextResponse.json({ error: 'Invalid array value for sizes' }, { status: 400 });
      }
      const cleanSizes = raw.sizes
        .filter((s: unknown) => s && typeof s === 'object')
        .map((s: Record<string, unknown>) => ({
          label: String(s.label || '').trim(),
          price: Number(s.price),
          ...(s.compareAtPrice !== undefined && s.compareAtPrice !== '' && Number(s.compareAtPrice) > 0
            ? { compareAtPrice: Number(s.compareAtPrice) }
            : {}),
        }))
        .filter((s: { label: string; price: number }) => s.label && Number.isFinite(s.price) && s.price > 0);
      updates.sizes = cleanSizes;
    }

    if (Object.keys(updates).length === 0 && Object.keys(unsets).length === 0) {
      return NextResponse.json({ error: 'No valid fields provided for update' }, { status: 400 });
    }

    const updateOps: Record<string, unknown> = {};
    if (Object.keys(updates).length > 0) updateOps.$set = updates;
    if (Object.keys(unsets).length > 0) updateOps.$unset = unsets;

    const updated = await ProductModel.findOneAndUpdate({ id }, updateOps, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({ product: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const { id } = await params;
    const deleted = await ProductModel.findOneAndDelete({ id });
    if (!deleted) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete product' },
      { status: 500 }
    );
  }
}
