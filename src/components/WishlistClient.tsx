'use client';

import Link from 'next/link';
import { ProductItem } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/ProductCard';

export function WishlistClient({ products }: { products: ProductItem[] }) {
  const { wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="pb-12">
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <div className="max-w-site mx-auto px-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Your Wishlist</h1>
        </div>
      </div>
      <div className="fringe-divider" />
      <div className="max-w-site mx-auto px-6 pt-8">
        {items.length === 0 ? (
          <div className="text-center py-10">
            <p className="mb-4 text-brandMuted">
              You haven&apos;t saved any carpets to your wishlist yet.
            </p>
            <Link href="/collections/all" className="btn-primary">
              Explore Carpets
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
