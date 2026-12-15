import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CollectionClient } from '@/components/CollectionClient';
import { CATEGORIES, PRODUCTS, CategoryItem, ProductItem } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { CategoryModel } from '@/models/Category';
import { ProductModel } from '@/models/Product';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const resolved = await params;
  const slug = resolved.slug?.[0] || 'all';
  const cat = CATEGORIES.find((c) => c.slug === slug);
  const title = cat ? `${cat.title} Collection | Carpet Haven` : 'All Carpets & Rugs | Carpet Haven';
  return {
    title,
    description: `Browse ${cat ? cat.title : 'hand-knotted wool, vintage Persian, and modern carpets'} in multiple sizes and colors.`,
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
    const [dbCats, dbProds] = await Promise.all([
      CategoryModel.find().lean(),
      ProductModel.find().lean(),
    ]);
    if (dbCats.length > 0) categories = JSON.parse(JSON.stringify(dbCats));
    if (dbProds.length > 0) products = JSON.parse(JSON.stringify(dbProds));
  } catch (err) {
    console.warn('CollectionPage using static catalog fallback:', err);
  }

  return (
    <Suspense fallback={<div className="p-12 text-center">Loading carpets...</div>}>
      <CollectionClient slug={slug} categories={categories} products={products} />
    </Suspense>
  );
}
