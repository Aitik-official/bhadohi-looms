import { WishlistClient } from '@/components/WishlistClient';
import { PRODUCTS, ProductItem } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  let products: ProductItem[] = PRODUCTS;
  try {
    await connectDB();
    const dbProds = await ProductModel.find().lean();
    if (dbProds.length > 0) {
      products = JSON.parse(JSON.stringify(dbProds));
    }
  } catch (err) {
    console.warn('WishlistPage using static catalog fallback:', err);
  }

  return <WishlistClient products={products} />;
}
