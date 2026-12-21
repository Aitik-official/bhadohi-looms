import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CollectionClient } from '@/components/CollectionClient';
import { CATEGORIES, PRODUCTS, CategoryItem, ProductItem } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { CategoryModel } from '@/models/Category';
import { ProductModel } from '@/models/Product';
import { PRODUCT_CARD_PROJECTION } from '@/lib/catalogQueries';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const resolved = await params;
  const slug = resolved.slug?.[0] || 'all';
  let cat: Pick<CategoryItem, 'title' | 'slug'> | undefined;
  if (slug !== 'all') {
    try {
      await connectDB();
      const dbCat = await CategoryModel.findOne({ slug }).select('title slug').lean<CategoryItem | null>();
      if (dbCat) cat = dbCat;
    } catch {
      // fallback to static
    }
    if (!cat) {
      cat = CATEGORIES.find((c) => c.slug === slug);
    }
  }
  const title = cat ? `${cat.title} Collection | Bhadohi Looms` : 'All Carpets & Rugs | Bhadohi Looms';
  return {
    title,
    description: `Browse ${cat ? cat.title : 'hand-knotted wool, vintage Persian, and modern carpets'} crafted in Bhadohi in multiple sizes and colors.`,
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const resolved = await params;
  const slug = resolved.slug?.[0] || 'all';

  let categories: CategoryItem[] = CATEGORIES;
  let products: ProductItem[] = PRODUCTS;

  try {
    await connectDB();
    const dbCats = await CategoryModel.find().lean<CategoryItem[]>();
    if (dbCats.length > 0) categories = JSON.parse(JSON.stringify(dbCats));

    let productQuery: Record<string, unknown> = {};
    if (slug && slug !== 'all') {
      const childSlugs = categories.filter((c) => c.parentSlug === slug).map((c) => c.slug);
      const allTargetSlugs = [slug, ...childSlugs];
      productQuery = {
        $or: [{ categorySlug: { $in: allTargetSlugs } }, { categorySlugs: { $in: allTargetSlugs } }],
      };
    }

    const dbProds = await ProductModel.find(productQuery, PRODUCT_CARD_PROJECTION).lean();
    if (dbProds.length > 0) {
      products = JSON.parse(JSON.stringify(dbProds));
    } else if (slug === 'all') {
      const anyCount = await ProductModel.estimatedDocumentCount();
      if (anyCount > 0) products = [];
    } else {
      const anyCount = await ProductModel.estimatedDocumentCount();
      if (anyCount > 0) products = [];
    }
  } catch (err) {
    console.warn('CollectionPage using static catalog fallback:', err);
  }

  return (
    <Suspense fallback={<div className="p-12 text-center">Loading carpets...</div>}>
      <CollectionClient slug={slug} categories={categories} products={products} />
    </Suspense>
  );
}
