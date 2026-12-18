import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { PRODUCTS, ProductItem } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { PRODUCT_CARD_PROJECTION } from '@/lib/catalogQueries';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let prod: ProductItem | undefined;
  try {
    await connectDB();
    const dbProd = await ProductModel.findOne({ slug }).lean();
    if (dbProd) prod = JSON.parse(JSON.stringify(dbProd));
  } catch {
    // fallback
  }
  if (!prod) {
    prod = PRODUCTS.find((p) => p.slug === slug);
  }
  if (!prod) {
    return { title: 'Product Not Found | Bhadohi Looms' };
  }
  return {
    title: `${prod.title} | Bhadohi Looms`,
    description: prod.description?.[0] || `${prod.title} — Handcrafted carpet by Bhadohi Looms.`,
    openGraph: {
      title: `${prod.title} | Bhadohi Looms`,
      description: prod.description?.[0] || `${prod.title} — Handcrafted carpet by Bhadohi Looms.`,
      images: [prod.image],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product: ProductItem | undefined;
  let related: ProductItem[] = [];

  try {
    await connectDB();
    const [dbProd, dbRelated] = await Promise.all([
      ProductModel.findOne({ slug }).lean(),
      ProductModel.find({ slug: { $ne: slug }, isTrending: true }, PRODUCT_CARD_PROJECTION)
        .limit(4)
        .lean(),
    ]);
    if (dbProd) product = JSON.parse(JSON.stringify(dbProd));
    if (dbRelated.length > 0) {
      related = JSON.parse(JSON.stringify(dbRelated));
    } else if (dbProd) {
      const fallbackRel = await ProductModel.find(
        { slug: { $ne: slug }, categorySlug: (dbProd as unknown as ProductItem).categorySlug },
        PRODUCT_CARD_PROJECTION
      )
        .limit(4)
        .lean();
      related = JSON.parse(JSON.stringify(fallbackRel));
    }
  } catch (err) {
    console.warn('ProductPage using static catalog fallback:', err);
  }

  if (!product) {
    product = PRODUCTS.find((p) => p.slug === slug);
    if (product && related.length === 0) {
      related = PRODUCTS.filter((p) => p.id !== product!.id && p.isTrending).slice(0, 4);
    }
  }

  if (!product) {
    notFound();
  }

  const inrPrice = Math.round(product.price * 84);
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: [product.image, ...(product.gallery || [])].filter(Boolean).slice(0, 4),
    description:
      product.description?.[0] || `${product.title} handwoven in Bhadohi using ${product.material || 'Wool'}.`,
    brand: {
      '@type': 'Brand',
      name: product.vendor || 'Bhadohi Looms',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: inrPrice,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating || 5,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient product={product} related={related} />
    </>
  );
}
