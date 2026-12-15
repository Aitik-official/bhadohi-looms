import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { CATEGORIES, buildDefaultSizes } from '@/data/catalog';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

const DEFAULT_FALLBACK_IMAGE =
  'https://res.cloudinary.com/rpdxkihi/image/upload/v1796635039/carpet-haven/carpet-asset-7.jpg';

function normalizeImageUrl(raw: unknown): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  const driveMatch = val.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${driveMatch[1]}`;
  }
  return val;
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }

  try {
    await connectDB();
    const body = await req.json();
    const rows = Array.isArray(body?.products) ? body.products : [];
    if (rows.length === 0) {
      return NextResponse.json({ error: 'No product rows provided' }, { status: 400 });
    }

    let createdCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i] || {};
      const title = String(row.title || '').trim();
      const price = Number(row.price);

      if (!title || !Number.isFinite(price) || price <= 0) {
        errors.push(`Row ${i + 1}: valid title and price are required`);
        continue;
      }

      const categorySlug = String(row.categorySlug || 'wool-carpet').trim();
      const cat = CATEGORIES.find((c) => c.slug === categorySlug);
      const compareAtPrice = row.compareAtPrice
        ? Number(row.compareAtPrice)
        : Math.round(price * 1.15);
      const slug =
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') +
        '-' +
        Date.now().toString().slice(-4) +
        '-' +
        i;
      const image = normalizeImageUrl(row.image) || DEFAULT_FALLBACK_IMAGE;
      const flatLayImage = normalizeImageUrl(row.flatLayImage) || image;
      const macroImage = normalizeImageUrl(row.macroImage) || image;
      const gallery = Array.from(new Set([image, flatLayImage, macroImage]));

      const colors =
        typeof row.colors === 'string' && row.colors.trim()
          ? row.colors
              .split('|')
              .map((c: string) => c.trim())
              .filter(Boolean)
          : ['Brown', 'Beige'];

      await ProductModel.create({
        id: `p-${Date.now()}-${i}`,
        slug,
        title,
        vendor: 'Bhadohi Looms',
        category: cat?.title || 'Wool Carpet',
        categorySlug,
        size: String(row.size || '8×10 ft').trim(),
        sizes: buildDefaultSizes(price, compareAtPrice),
        material: String(row.material || 'Wool').trim(),
        weave: String(row.weave || 'Hand-Knotted').trim(),
        room: String(row.room || 'Living Room').trim(),
        price,
        compareAtPrice,
        discountPercent:
          compareAtPrice > price
            ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
            : undefined,
        inStock: String(row.inStock ?? 'true').toLowerCase() !== 'false',
        colors,
        image,
        flatLayImage,
        macroImage,
        gallery,
        description: [
          String(row.description || '').trim() ||
            'Handcrafted carpet woven from premium natural fibers for enduring comfort and elegance.',
        ],
      });
      createdCount += 1;
    }

    return NextResponse.json({ createdCount, errors }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Bulk import failed' },
      { status: 500 }
    );
  }
}
