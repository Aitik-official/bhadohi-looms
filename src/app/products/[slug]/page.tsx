import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { PRODUCTS, ProductItem } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';

export const dynamic = 'force-dynamic';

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
    return { title: 'Product Not Found | Carpet Haven' };
  }
  return {
    title: `${prod.title} | Carpet Haven`,
    description: prod.description[0],
    openGraph: {
      title: prod.title,
      description: prod.description[0],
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

  let allProducts: ProductItem[] = PRODUCTS;
  try {
    await connectDB();
    const dbProds = await ProductModel.find().lean();
    if (dbProds.length > 0) allProducts = JSON.parse(JSON.stringify(dbProds));
  } catch (err) {
    console.warn('ProductPage using static catalog fallback:', err);
  }

  const product = allProducts.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }
  const related = allProducts.filter((p) => p.id !== product.id && p.isTrending).slice(0, 4);

  return <ProductDetailClient product={product} related={related} />;
}
