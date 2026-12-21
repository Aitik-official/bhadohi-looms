/**
 * Shared projection for product cards and category/home grids.
 * Keeps heavy detail copy (careInstructions, shippingDetails, additionalInfo, highlights, macroImage)
 * out of list SSR payloads while preserving fields needed by ProductCard, filters, and QuickViewModal.
 */
export const PRODUCT_CARD_PROJECTION = {
  _id: 0,
  id: 1,
  slug: 1,
  title: 1,
  vendor: 1,
  category: 1,
  categorySlug: 1,
  categorySlugs: 1,
  tags: 1,
  size: 1,
  sizes: 1,
  material: 1,
  weave: 1,
  room: 1,
  price: 1,
  compareAtPrice: 1,
  discountPercent: 1,
  inStock: 1,
  stockQty: 1,
  lowStockThreshold: 1,
  colors: 1,
  rating: 1,
  reviewCount: 1,
  image: 1,
  flatLayImage: 1,
  gallery: { $slice: 2 },
  description: { $slice: 1 },
  isFeatured: 1,
  isTrending: 1,
} as const;

/**
 * Injects Cloudinary automatic format (WebP/AVIF), quality, and width constraint
 * for Cloudinary URLs that do not already contain transformation flags.
 */
export function optimizeCloudinaryUrl(url: string, width = 800): string {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url;
  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const rest = url.slice(idx + marker.length);
  // Skip if transformations already exist before v<digits>/ or filename
  if (/^(f_auto|q_auto|w_\d+|c_)/.test(rest)) return url;
  return `${url.slice(0, idx + marker.length)}f_auto,q_auto,w_${width},c_limit/${rest}`;
}
