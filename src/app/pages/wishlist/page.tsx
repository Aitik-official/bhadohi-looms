import { WishlistClient } from '@/components/WishlistClient';
import { PRODUCTS, ProductItem } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { PRODUCT_CARD_PROJECTION } from '@/lib/catalogQueries';

export const revalidate = 60;

export default async function WishlistPage() {
  let products: ProductItem[] = PRODUCTS;
  try {
    await connectDB();
    const dbProds = await ProductModel.find({}, PRODUCT_CARD_PROJECTION).lean();
    if (dbProds.length > 0) {
      products = JSON.parse(JSON.stringify(dbProds));
    }
  } catch (err) {
    console.warn('WishlistPage using static catalog fallback:', err);
  }

  return <WishlistClient products={products} />;
}
