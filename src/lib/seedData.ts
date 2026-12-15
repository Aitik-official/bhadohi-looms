import { connectDB } from './mongodb';
import { uploadRemoteImage } from './cloudinary';
import {
  CATEGORIES,
  PRODUCTS,
  BLOG_POSTS,
  DEFAULT_SITE_MEDIA,
  buildDefaultSizes,
} from '@/data/catalog';
import { CategoryModel } from '@/models/Category';
import { ProductModel } from '@/models/Product';
import { BlogPostModel } from '@/models/BlogPost';
import { SiteMediaModel } from '@/models/SiteMedia';

const MATERIAL_BY_CAT: Record<string, { material: string; weave: string; room: string }> = {
  'wool-carpet': { material: 'Wool', weave: 'Hand-Knotted', room: 'Living Room' },
  'vintage-carpet': { material: 'Silk & Wool', weave: 'Hand-Knotted', room: 'Living Room' },
  'floral-carpet': { material: 'Silk', weave: 'Hand-Tufted', room: 'Bedroom' },
  'modern-carpet': { material: 'Wool', weave: 'Hand-Tufted', room: 'Living Room' },
  'office-carpet': { material: 'Jute & Wool', weave: 'Flatweave', room: 'Office' },
  'living-room-carpet': { material: 'Wool', weave: 'Hand-Knotted', room: 'Living Room' },
};

export async function ensureSeeded(forceUpload = false) {
  await connectDB();

  const existingProducts = await ProductModel.countDocuments();
  const existingCategories = await CategoryModel.countDocuments();
  const existingBlogs = await BlogPostModel.countDocuments();

  if (existingProducts > 0 && existingCategories > 0 && existingBlogs > 0 && !forceUpload) {
    return {
      seeded: false,
      categories: existingCategories,
      products: existingProducts,
      blogs: existingBlogs,
    };
  }

  const uniqueUrls = new Set<string>();
  CATEGORIES.forEach((c) => uniqueUrls.add(c.image));
  PRODUCTS.forEach((p) => {
    uniqueUrls.add(p.image);
    p.gallery.forEach((g) => uniqueUrls.add(g));
  });
  BLOG_POSTS.forEach((b) => uniqueUrls.add(b.image));
  uniqueUrls.add(DEFAULT_SITE_MEDIA.hero.image);
  DEFAULT_SITE_MEDIA.heroSlides?.forEach((s) => uniqueUrls.add(s.image));
  uniqueUrls.add(DEFAULT_SITE_MEDIA.offer.image);
  DEFAULT_SITE_MEDIA.promoBanners.forEach((b) => uniqueUrls.add(b.image));

  const urlMap = new Map<string, string>();
  let idx = 0;
  for (const url of uniqueUrls) {
    idx += 1;
    const cloudUrl = await uploadRemoteImage(url, `carpet-asset-${idx}`, 'carpet-haven');
    urlMap.set(url, cloudUrl);
  }

  for (const cat of CATEGORIES) {
    await CategoryModel.findOneAndUpdate(
      { id: cat.id },
      { ...cat, image: urlMap.get(cat.image) || cat.image },
      { upsert: true, new: true }
    );
  }

  for (const prod of PRODUCTS) {
    const meta = MATERIAL_BY_CAT[prod.categorySlug] || {
      material: 'Wool',
      weave: 'Hand-Knotted',
      room: 'Living Room',
    };
    const mappedGallery = prod.gallery.map((g) => urlMap.get(g) || g);
    await ProductModel.findOneAndUpdate(
      { id: prod.id },
      {
        ...prod,
        material: prod.material || meta.material,
        weave: prod.weave || meta.weave,
        room: prod.room || meta.room,
        sizes: prod.sizes || buildDefaultSizes(prod.price, prod.compareAtPrice),
        image: urlMap.get(prod.image) || prod.image,
        flatLayImage: mappedGallery[1] || urlMap.get(prod.image) || prod.image,
        macroImage: mappedGallery[2] || urlMap.get(prod.image) || prod.image,
        gallery: mappedGallery,
      },
      { upsert: true, new: true }
    );
  }

  for (const blog of BLOG_POSTS) {
    await BlogPostModel.findOneAndUpdate(
      { id: blog.id },
      { ...blog, image: urlMap.get(blog.image) || blog.image },
      { upsert: true, new: true }
    );
  }

  await SiteMediaModel.findOneAndUpdate(
    { key: 'default' },
    {
      hero: {
        ...DEFAULT_SITE_MEDIA.hero,
        image: urlMap.get(DEFAULT_SITE_MEDIA.hero.image) || DEFAULT_SITE_MEDIA.hero.image,
      },
      heroSlides: (DEFAULT_SITE_MEDIA.heroSlides || []).map((s) => ({
        ...s,
        image: urlMap.get(s.image) || s.image,
      })),
      offer: {
        ...DEFAULT_SITE_MEDIA.offer,
        image: urlMap.get(DEFAULT_SITE_MEDIA.offer.image) || DEFAULT_SITE_MEDIA.offer.image,
      },
      promoBanners: DEFAULT_SITE_MEDIA.promoBanners.map((b) => ({
        ...b,
        image: urlMap.get(b.image) || b.image,
      })),
    },
    { upsert: true, new: true }
  );

  return {
    seeded: true,
    categories: CATEGORIES.length,
    products: PRODUCTS.length,
    blogs: BLOG_POSTS.length,
  };
}
