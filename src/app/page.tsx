import { HomeClient } from '@/components/HomeClient';
import {
  CATEGORIES,
  PRODUCTS,
  BLOG_POSTS,
  DEFAULT_SITE_MEDIA,
  CategoryItem,
  ProductItem,
  BlogPost,
  SiteMediaData,
} from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { CategoryModel } from '@/models/Category';
import { ProductModel } from '@/models/Product';
import { BlogPostModel } from '@/models/BlogPost';
import { SiteMediaModel } from '@/models/SiteMedia';
import { PRODUCT_CARD_PROJECTION } from '@/lib/catalogQueries';

export const revalidate = 60;

export default async function HomePage() {
  let categories: CategoryItem[] = CATEGORIES;
  let products: ProductItem[] = PRODUCTS;
  let blogs: BlogPost[] = BLOG_POSTS;
  let siteMedia: SiteMediaData = DEFAULT_SITE_MEDIA;

  try {
    await connectDB();
    const [dbCats, dbProds, dbBlogs, dbMedia] = await Promise.all([
      CategoryModel.find().sort({ homeOrder: 1, createdAt: 1 }).lean(),
      ProductModel.find({}, PRODUCT_CARD_PROJECTION).lean(),
      BlogPostModel.find().sort({ createdAt: -1 }).lean(),
      SiteMediaModel.findOne({ key: 'default' }).lean(),
    ]);
    if (dbCats.length > 0) {
      categories = JSON.parse(JSON.stringify(dbCats));
    }
    if (dbProds.length > 0) {
      products = JSON.parse(JSON.stringify(dbProds));
    }
    if (dbBlogs.length > 0) {
      blogs = JSON.parse(JSON.stringify(dbBlogs));
    }
    if (dbMedia) {
      siteMedia = JSON.parse(JSON.stringify(dbMedia));
    }
  } catch (err) {
    console.warn('HomePage using static catalog fallback:', err);
  }

  return (
    <HomeClient
      categories={categories}
      products={products}
      blogs={blogs}
      siteMedia={siteMedia}
    />
  );
}
