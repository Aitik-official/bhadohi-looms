'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Eye, Share2, Check } from 'lucide-react';
import { ProductItem, ASSETS } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

interface Props {
  product: ProductItem;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<Props> = ({ product, layout = 'grid' }) => {
  const { addToCart, toggleWishlist, wishlist, setQuickViewProduct, formatPrice } = useStore();
  const [imgSrc, setImgSrc] = useState(product.image);
  const [flatSrc, setFlatSrc] = useState(product.flatLayImage || product.gallery[1] || product.image);
  const [copied, setCopied] = useState(false);
  const isWishlisted = wishlist.includes(product.id);
  const isList = layout === 'list';

  return (
    <div
      className={`group bg-white border border-cardBorder rounded-md overflow-hidden flex transition-all duration-300 hover:border-gold/60 hover:shadow-xl hover:-translate-y-1 ${
        isList ? 'flex-col sm:flex-row items-stretch' : 'flex-col h-full'
      }`}
    >
      <div
        className={`relative bg-cardBg overflow-hidden ${
          isList ? 'aspect-square sm:w-[220px] shrink-0' : 'aspect-[4/3] w-full'
        }`}
      >
        {product.discountPercent && (
          <span className="absolute top-2.5 left-2.5 bg-accent text-white text-[11px] font-bold px-2.5 py-0.5 rounded-sm shadow-sm z-20">
            -{product.discountPercent}%
          </span>
        )}
        {!product.inStock && (
          <span className="absolute top-2.5 left-2.5 bg-headerBg/90 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-sm z-20">
            Sold Out
          </span>
        )}

        <Link href={`/products/${product.slug}`} className="block relative w-full h-full">
          {/* Primary Room View */}
          <Image
            src={imgSrc}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-opacity duration-300 group-hover:opacity-0"
            onError={() => setImgSrc(ASSETS.fallbackCarpet)}
          />
          {/* Hover Top-Down Flat-Lay View */}
          <Image
            src={flatSrc}
            alt={`${product.title} flat-lay view`}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:scale-105"
            onError={() => setFlatSrc(ASSETS.fallbackCarpet)}
          />
          <span className="absolute bottom-12 left-2.5 bg-white/90 text-brandText text-[10px] font-semibold px-2 py-0.5 rounded-[2px] opacity-0 group-hover:opacity-100 transition-opacity z-10">
            Flat-Lay View
          </span>
        </Link>

        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 opacity-0 translate-x-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 z-20">
          <button
            type="button"
            title="Wishlist"
            onClick={() => toggleWishlist(product.id)}
            className={`w-8 h-8 rounded-full border border-cardBorder flex items-center justify-center transition-colors ${
              isWishlisted
                ? 'bg-accent border-accent text-white'
                : 'bg-white text-brandText hover:bg-accent hover:border-accent hover:text-white'
            }`}
          >
            <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            title="Quick View"
            onClick={() => setQuickViewProduct(product)}
            className="w-8 h-8 rounded-full bg-white border border-cardBorder flex items-center justify-center text-brandText hover:bg-accent hover:border-accent hover:text-white transition-colors"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            title={copied ? 'Link Copied!' : 'Share'}
            onClick={async () => {
              const url = `${window.location.origin}/products/${product.slug}`;
              if (navigator.share) {
                try {
                  await navigator.share({ title: product.title, url });
                  return;
                } catch {
                  // fallback to clipboard
                }
              }
              await navigator.clipboard.writeText(url).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="w-8 h-8 rounded-full bg-white border border-cardBorder flex items-center justify-center text-brandText hover:bg-accent hover:border-accent hover:text-white transition-colors"
          >
            {copied ? <Check size={14} /> : <Share2 size={14} />}
          </button>
        </div>

        <div className="absolute left-2.5 right-2.5 bottom-2.5 opacity-0 translate-y-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 z-20">
          {product.colors.length > 1 ? (
            <button
              type="button"
              onClick={() => setQuickViewProduct(product)}
              className="w-full bg-headerBg hover:bg-accent text-white py-2.5 px-3 text-xs font-bold tracking-wider rounded-[2px]"
            >
              SELECT OPTIONS
            </button>
          ) : (
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addToCart(product)}
              className="w-full bg-headerBg hover:bg-accent disabled:bg-neutral-400 text-white py-2.5 px-3 text-xs font-bold tracking-wider rounded-[2px]"
            >
              {product.inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
            </button>
          )}
        </div>
      </div>

      <div className={`flex flex-col gap-1 ${isList ? 'flex-1 p-5 justify-center' : 'p-3 flex-1'}`}>
        <div className="text-[11px] text-brandMuted uppercase tracking-wider truncate">
          {product.vendor} &bull; {product.weave || 'Hand-Knotted'}
        </div>
        <Link
          href={`/products/${product.slug}`}
          className="font-serif text-[15px] font-bold text-brandText hover:text-accent leading-snug line-clamp-1"
        >
          {product.title}
        </Link>
        <div className="text-xs text-brandMuted truncate">
          Size: {product.size} &bull; {product.material || 'Wool'}
        </div>
        <div className="mt-auto pt-1.5 flex items-baseline justify-between gap-1.5">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="text-[13px] sm:text-sm font-bold text-accent whitespace-nowrap">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-[11px] text-neutral-400 line-through whitespace-nowrap">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          {product.colors.length > 0 && (
            <span className="text-[11px] text-brandMuted whitespace-nowrap shrink-0">
              {product.colors.length} {product.colors.length === 1 ? 'color' : 'colors'}
            </span>
          )}
        </div>

        {isList && (
          <div className="mt-3 flex flex-col items-start gap-3">
            <p className="text-[13px] text-brandMuted">{product.description[0]}</p>
            <button
              type="button"
              className="btn-dark"
              onClick={() => addToCart(product)}
              disabled={!product.inStock}
            >
              {product.inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
