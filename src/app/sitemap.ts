import type { MetadataRoute } from 'next';
import { CATEGORIES, PRODUCTS, BLOG_POSTS, CategoryItem, ProductItem, BlogPost } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { CategoryModel } from '@/models/Category';
import { ProductModel } from '@/models/Product';
import { BlogPostModel } from '@/models/BlogPost';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  let categories: CategoryItem[] = CATEGORIES;
  let products: ProductItem[] = PRODUCTS;
  let blogs: BlogPost[] = BLOG_POSTS;

  try {
    await connectDB();
    const [dbCats, dbProds, dbBlogs] = await Promise.all([
      CategoryModel.find().select('slug').lean(),
      ProductModel.find().select('slug').lean(),
      BlogPostModel.find().select('slug').lean(),
    ]);
    if (dbCats.length > 0) categories = dbCats as unknown as CategoryItem[];
    if (dbProds.length > 0) products = dbProds as unknown as ProductItem[];
    if (dbBlogs.length > 0) blogs = dbBlogs as unknown as BlogPost[];
  } catch {
    // Fallback to static catalog
  }

  const staticRoutes = [
    '',
    '/collections/all',
    '/blogs/news',
    '/pages/about-us',
    '/pages/contact',
    '/pages/custom-carpets',
    '/pages/size-guide',
    '/pages/shipping',
    '/pages/returns',
    '/pages/faqs',
    '/pages/privacy',
    '/pages/terms',
    '/track-order',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${baseUrl}/collections/${c.slug}`,
    lastModified: new Date(),
  }));

  const productRoutes = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: new Date(),
  }));

  const blogRoutes = blogs.map((b) => ({
    url: `${baseUrl}/blogs/news/${b.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}
