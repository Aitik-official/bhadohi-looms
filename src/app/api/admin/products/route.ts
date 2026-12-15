import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { buildDefaultSizes } from '@/data/catalog';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const products = await ProductModel.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const body = await req.json();
    const title = String(body.title || '').trim();
    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }
    const slug =
      body.slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
        '-' +
        Date.now().toString().slice(-4);

    const price = Number(body.price) || 450;
    const compareAtPrice = body.compareAtPrice ? Number(body.compareAtPrice) : Math.round(price * 1.15);
    const image = body.image || 'https://res.cloudinary.com/rpdxkihi/image/upload/v1796635039/carpet-haven/carpet-asset-7.jpg';

    const created = await ProductModel.create({
      id: `p-${Date.now()}`,
      slug,
      title,
      vendor: body.vendor || 'Carpet Haven',
      category: body.category || 'Wool Carpet',
      categorySlug: body.categorySlug || 'wool-carpet',
      size: body.size || '8 x 10ft',
      sizes: body.sizes?.length ? body.sizes : buildDefaultSizes(price, compareAtPrice),
      material: body.material || 'Wool',
      weave: body.weave || 'Hand-Knotted',
      room: body.room || 'Living Room',
      price,
      compareAtPrice,
      discountPercent: Math.round(((compareAtPrice - price) / compareAtPrice) * 100) || undefined,
      inStock: body.inStock ?? true,
      colors: body.colors?.length ? body.colors : ['Brown', 'Beige'],
      image,
      flatLayImage: body.flatLayImage || image,
      macroImage: body.macroImage || image,
      gallery: [image, body.flatLayImage || image, body.macroImage || image],
      description: [
        body.description ||
          'Handcrafted carpet woven from premium natural fibers for enduring comfort and elegance.',
      ],
      isFeatured: Boolean(body.isFeatured),
      isTrending: Boolean(body.isTrending),
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create product' },
      { status: 500 }
    );
  }
}
