import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { CategoryModel } from '@/models/Category';
import { StoreSettingsModel } from '@/models/StoreSettings';
import { CATEGORIES, DEFAULT_CURRENCIES, SizeVariant, buildDefaultSizes } from '@/data/catalog';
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

function toBasePrice(rawAmount: number, rowCurrency: string, activeInrRate: number): number {
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) return 0;
  if (rowCurrency === 'INR' && activeInrRate > 0 && activeInrRate !== 1) {
    return rawAmount / activeInrRate;
  }
  return rawAmount;
}

function parseSizeVariants(
  rawSizes: unknown,
  rowCurrency: string,
  activeInrRate: number
): SizeVariant[] {
  if (Array.isArray(rawSizes)) {
    const out: SizeVariant[] = [];
    for (const item of rawSizes) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      const label = String(rec.label || '').trim();
      const rawPrice = Number(rec.price);
      if (!label || !Number.isFinite(rawPrice) || rawPrice <= 0) continue;
      const rawCompare = rec.compareAtPrice !== undefined && rec.compareAtPrice !== ''
        ? Number(rec.compareAtPrice)
        : undefined;
      const price = toBasePrice(rawPrice, rowCurrency, activeInrRate);
      const compareAtPrice =
        rawCompare && Number.isFinite(rawCompare) && rawCompare > rawPrice
          ? toBasePrice(rawCompare, rowCurrency, activeInrRate)
          : undefined;
      out.push({ label, price, ...(compareAtPrice ? { compareAtPrice } : {}) });
    }
    return out;
  }

  const text = String(rawSizes || '').trim();
  if (!text) return [];

  const out: SizeVariant[] = [];
  const entries = text.split('|').map((s) => s.trim()).filter(Boolean);
  for (const entry of entries) {
    const parts = entry.split(':').map((p) => p.trim());
    if (parts.length < 2) continue;
    // Last 1 or 2 numeric parts are price (and optional compareAtPrice)
    const lastNum = Number(parts[parts.length - 1]);
    if (!Number.isFinite(lastNum) || lastNum <= 0) continue;

    let label = '';
    let rawPrice = lastNum;
    let rawCompare: number | undefined;

    if (parts.length >= 3) {
      const prevNum = Number(parts[parts.length - 2]);
      if (Number.isFinite(prevNum) && prevNum > 0) {
        label = parts.slice(0, -2).join(':').trim();
        rawPrice = prevNum;
        rawCompare = lastNum;
      } else {
        label = parts.slice(0, -1).join(':').trim();
      }
    } else {
      label = parts[0].trim();
    }

    if (!label) continue;
    const price = toBasePrice(rawPrice, rowCurrency, activeInrRate);
    const compareAtPrice =
      rawCompare && rawCompare > rawPrice
        ? toBasePrice(rawCompare, rowCurrency, activeInrRate)
        : undefined;
    out.push({ label, price, ...(compareAtPrice ? { compareAtPrice } : {}) });
  }
  return out;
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

    const defaultBodyCurrency = String(body?.priceCurrency || '').trim().toUpperCase();
    const settingsDoc = await StoreSettingsModel.findOne({ key: 'default' }).lean<{
      currencies?: { code: string; rateFromUsd: number }[];
    } | null>();
    const activeCurrencies = settingsDoc?.currencies?.length
      ? settingsDoc.currencies
      : DEFAULT_CURRENCIES;
    const inrCurrency = activeCurrencies.find((c) => c.code === 'INR') || activeCurrencies[0];
    const activeInrRate = inrCurrency?.rateFromUsd || 84;

    const dbCategories = await CategoryModel.find().lean<{ slug: string; title: string }[]>();
    const allCategories = dbCategories.length > 0 ? dbCategories : CATEGORIES;

    let createdCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i] || {};
      const title = String(row.title || '').trim();
      const rowCurrency = String(row.priceCurrency || defaultBodyCurrency || 'USD')
        .trim()
        .toUpperCase();

      const parsedSizes = parseSizeVariants(row.sizes, rowCurrency, activeInrRate);
      let rawPrice = Number(row.price);
      let rawCompare = row.compareAtPrice !== undefined && row.compareAtPrice !== ''
        ? Number(row.compareAtPrice)
        : undefined;

      let defaultSizeLabel = String(row.size || '').trim();
      if ((!Number.isFinite(rawPrice) || rawPrice <= 0) && parsedSizes.length > 0) {
        const matched = defaultSizeLabel
          ? parsedSizes.find((s) => s.label.toLowerCase() === defaultSizeLabel.toLowerCase())
          : undefined;
        const chosen = matched || parsedSizes[0];
        if (!defaultSizeLabel) defaultSizeLabel = chosen.label;
        rawPrice =
          rowCurrency === 'INR' && activeInrRate !== 1
            ? chosen.price * activeInrRate
            : chosen.price;
      }

      if (!title || !Number.isFinite(rawPrice) || rawPrice <= 0) {
        errors.push(`Row ${i + 1}: valid title and price are required`);
        continue;
      }

      if (!defaultSizeLabel) {
        defaultSizeLabel = parsedSizes[0]?.label || '8×10 ft';
      }

      const price = toBasePrice(rawPrice, rowCurrency, activeInrRate);
      const compareAtPrice =
        rawCompare && Number.isFinite(rawCompare) && rawCompare > rawPrice
          ? toBasePrice(rawCompare, rowCurrency, activeInrRate)
          : undefined;

      const sizes =
        parsedSizes.length > 0 ? parsedSizes : buildDefaultSizes(price, compareAtPrice);

      const categorySlug = String(row.categorySlug || 'wool-carpets').trim();
      const extraCategorySlugs = Array.isArray(row.categorySlugs)
        ? row.categorySlugs.map((s: unknown) => String(s).trim()).filter(Boolean)
        : String(row.categorySlugs || '')
            .split(/[|,]/)
            .map((s) => s.trim())
            .filter(Boolean);
      const categorySlugs = Array.from(new Set([categorySlug, ...extraCategorySlugs]));
      const cat = allCategories.find((c) => c.slug === categorySlug);

      const tags = Array.isArray(row.tags)
        ? Array.from(new Set(row.tags.map((t: unknown) => String(t).trim()).filter(Boolean)))
        : Array.from(
            new Set(
              String(row.tags || '')
                .split(/[|,]/)
                .map((t) => t.trim())
                .filter(Boolean)
            )
          );
      const highlights = Array.isArray(row.highlights)
        ? Array.from(new Set(row.highlights.map((h: unknown) => String(h).trim()).filter(Boolean)))
        : Array.from(
            new Set(
              String(row.highlights || '')
                .split(/[|,]/)
                .map((h) => h.trim())
                .filter(Boolean)
            )
          );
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
      const extraGallery = String(row.gallery || '')
        .split('|')
        .map((g) => normalizeImageUrl(g))
        .filter(Boolean);
      const gallery = Array.from(new Set([image, flatLayImage, macroImage, ...extraGallery]));

      const colors =
        typeof row.colors === 'string' && row.colors.trim()
          ? row.colors
              .split('|')
              .map((c: string) => c.trim())
              .filter(Boolean)
          : ['Brown', 'Beige'];

      const descriptionText = String(row.description || '').trim();
      const description = descriptionText
        ? descriptionText.split(/\n+/).map((s) => s.trim()).filter(Boolean)
        : [
            'Handcrafted carpet woven from premium natural fibers for enduring comfort and elegance.',
          ];

      await ProductModel.create({
        id: `p-${Date.now()}-${i}`,
        slug,
        title,
        vendor: String(row.vendor || 'Bhadohi Looms').trim(),
        category: cat?.title || 'Wool Carpet',
        categorySlug,
        categorySlugs,
        tags,
        size: defaultSizeLabel,
        sizes,
        material: String(row.material || 'Wool').trim(),
        weave: String(row.weave || 'Hand-Knotted').trim(),
        room: String(row.room || 'Living Room').trim(),
        ...(row.psft ? { psft: String(row.psft).trim() } : {}),
        ...(row.texture ? { texture: String(row.texture).trim() } : {}),
        ...(row.pileThickness ? { pileThickness: String(row.pileThickness).trim() } : {}),
        ...(row.careInstructions ? { careInstructions: String(row.careInstructions).trim() } : {}),
        ...(row.shippingDetails ? { shippingDetails: String(row.shippingDetails).trim() } : {}),
        ...(row.additionalInfo ? { additionalInfo: String(row.additionalInfo).trim() } : {}),
        ...(highlights.length > 0 ? { highlights } : {}),
        price,
        ...(compareAtPrice ? { compareAtPrice } : {}),
        discountPercent:
          compareAtPrice && compareAtPrice > price
            ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
            : undefined,
        inStock: String(row.inStock ?? 'true').toLowerCase() !== 'false',
        ...(row.stockQty !== undefined && row.stockQty !== '' && Number.isFinite(Number(row.stockQty))
          ? { stockQty: Math.max(0, Math.floor(Number(row.stockQty))) }
          : { stockQty: 25 }),
        isFeatured: ['true', '1', 'yes'].includes(String(row.isFeatured || '').trim().toLowerCase()),
        isTrending: ['true', '1', 'yes'].includes(String(row.isTrending || '').trim().toLowerCase()),
        colors,
        image,
        flatLayImage,
        macroImage,
        gallery,
        description,
      });
      createdCount += 1;
    }

    revalidatePath('/', 'layout');
    return NextResponse.json({ createdCount, errors }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Bulk import failed' },
      { status: 500 }
    );
  }
}
