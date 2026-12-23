'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Check,
  Eye,
  Heart,
  Ruler,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ASSETS, ProductItem, buildDefaultSizes } from '@/data/catalog';
import { optimizeCloudinaryUrl } from '@/lib/catalogQueries';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/ProductCard';
import { PaginationBar } from '@/components/PaginationBar';

function WishlistItemCard({ product }: { product: ProductItem }) {
  const { toggleWishlist, addToCart, setQuickViewProduct, formatPrice, t } = useStore();

  const sizeOptions = useMemo(
    () =>
      product.sizes && product.sizes.length > 0
        ? product.sizes
        : buildDefaultSizes(product.price, product.compareAtPrice),
    [product]
  );

  const defaultSizeIdx = Math.max(
    0,
    sizeOptions.findIndex((s) => s.label === product.size)
  );
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(defaultSizeIdx);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Brown');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);

  const activeSize = sizeOptions[selectedSizeIdx] || sizeOptions[0];
  const primarySrc = optimizeCloudinaryUrl(product.image, 700);
  const flatSrc = optimizeCloudinaryUrl(product.flatLayImage || product.gallery?.[1] || product.image, 700);

  const handleMoveToCart = () => {
    if (!product.inStock) return;
    addToCart(product, selectedColor, 1, activeSize.label, activeSize.price, false, false);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      onMouseEnter={() => setHasHovered(true)}
      onFocus={() => setHasHovered(true)}
      className="group bg-white border border-cardBorder rounded-md overflow-hidden flex flex-col transition-all duration-300 hover:border-gold/70 hover:shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-cardBg overflow-hidden">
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
          <Image
            src={primarySrc}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-opacity duration-300 group-hover:opacity-0"
          />
          {hasHovered && (
            <Image
              src={flatSrc}
              alt={`${product.title} flat-lay`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:scale-105"
            />
          )}
        </Link>

        <div className="absolute top-2.5 right-2.5 flex gap-1.5 z-20">
          <button
            type="button"
            title="Quick View"
            onClick={() => setQuickViewProduct(product)}
            className="w-8 h-8 rounded-full bg-white/95 border border-cardBorder flex items-center justify-center text-brandText hover:bg-accent hover:border-accent hover:text-white transition-colors shadow-sm"
          >
            <Eye size={14} />
          </button>
          <button
            type="button"
            title="Remove from Wishlist"
            onClick={() => toggleWishlist(product.id)}
            className="w-8 h-8 rounded-full bg-white/95 border border-cardBorder flex items-center justify-center text-brandText hover:bg-red-600 hover:border-red-600 hover:text-white transition-colors shadow-sm"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Details & Interactive Controls */}
      <div className="p-4 flex flex-col gap-2.5 flex-1">
        <div>
          <div className="text-[11px] text-brandMuted uppercase tracking-wider truncate">
            {product.vendor} &bull; {product.weave || 'Hand-Knotted'}
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="font-serif text-[17px] font-bold text-brandText hover:text-accent leading-snug line-clamp-1 mt-0.5 block"
          >
            {product.title}
          </Link>
          <p className="text-xs text-brandMuted mt-0.5 truncate">
            {product.material || 'Wool'} &bull; {product.room || 'Living Room'}
          </p>
        </div>

        {/* Live Price */}
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-base font-bold text-accent">{formatPrice(activeSize.price)}</span>
          {activeSize.compareAtPrice && activeSize.compareAtPrice > activeSize.price && (
            <span className="text-xs text-neutral-400 line-through">
              {formatPrice(activeSize.compareAtPrice)}
            </span>
          )}
        </div>

        {/* Size Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-brandMuted mb-1">
            Select Size
          </label>
          <select
            value={selectedSizeIdx}
            onChange={(e) => setSelectedSizeIdx(Number(e.target.value))}
            aria-label={`Select size for ${product.title}`}
            className="w-full p-2 border border-frameBorder bg-pageBg/50 text-xs font-medium text-brandText outline-none focus:border-accent"
          >
            {sizeOptions.map((sz, idx) => (
              <option key={`${sz.label}-${idx}`} value={idx}>
                {sz.label} — {formatPrice(sz.price)}
              </option>
            ))}
          </select>
        </div>

        {/* Color Selector */}
        {product.colors.length > 0 && (
          <div>
            <span className="block text-[11px] font-semibold text-brandMuted mb-1">
              Color: <strong className="text-brandText">{selectedColor}</strong>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`px-2 py-0.5 border text-[11px] transition-colors ${
                    selectedColor === c
                      ? 'bg-headerBg text-white border-headerBg font-semibold'
                      : 'bg-white border-frameBorder text-brandText hover:border-accent'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto pt-2 flex flex-col gap-2">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleMoveToCart}
            className="btn-dark w-full py-2.5 px-3 text-xs tracking-wider uppercase"
          >
            {addedFeedback ? (
              <>
                <Check size={14} /> {t('addedToBag')}
              </>
            ) : (
              <>
                <ShoppingBag size={14} /> {product.inStock ? t('moveToBag') : t('outOfStock')}
              </>
            )}
          </button>
          <div className="flex items-center justify-between text-[11px] pt-0.5">
            <Link
              href={`/products/${product.slug}`}
              className="text-accent font-semibold hover:underline"
            >
              Full Product Details &rarr;
            </Link>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="text-brandMuted hover:text-red-700 underline"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WishlistClient({ products }: { products: ProductItem[] }) {
  const { wishlist, toggleWishlist, addToCart, formatPrice, t } = useStore();
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 8;

  const items = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginatedItems = items.slice((currentPage - 1) * perPage, currentPage * perPage);

  const recommended = useMemo(
    () => products.filter((p) => !wishlist.includes(p.id)).slice(0, 4),
    [products, wishlist]
  );

  const totalEstimate = useMemo(
    () => items.reduce((sum, item) => sum + (item.price || 0), 0),
    [items]
  );

  const inStockItems = items.filter((p) => p.inStock);

  const handleAddAllToBag = () => {
    for (const item of inStockItems) {
      const sizeOpts =
        item.sizes && item.sizes.length > 0
          ? item.sizes
          : buildDefaultSizes(item.price, item.compareAtPrice);
      const chosen = sizeOpts.find((s) => s.label === item.size) || sizeOpts[0];
      addToCart(item, item.colors[0] || 'Brown', 1, chosen.label, chosen.price, false, false);
    }
  };

  const handleClearWishlist = () => {
    for (const item of items) {
      toggleWishlist(item.id);
    }
  };

  const handleShareWishlist = async () => {
    const summary = items.map((i) => `• ${i.title} (${formatPrice(i.price)})`).join('\n');
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = `My Bhadohi Looms Wishlist:\n${summary}\n${url}`;
    await navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="pb-14">
      {/* Header Banner */}
      <div className="bg-geometric-pattern py-6 md:py-8 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-1">
            Curated For Your Space
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brandText">
            {t('yourWishlist')}
          </h1>
          <p className="text-xs sm:text-sm text-brandMuted mt-1.5 max-w-xl mx-auto">
            Compare saved weaves, choose your room dimensions, or move pieces straight into your bag.
          </p>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-4 sm:px-6 pt-7 sm:pt-9">
        {items.length === 0 ? (
          <div className="bg-white border border-cardBorder p-5 sm:p-12 text-center max-w-xl mx-auto shadow-sm">
            <div className="w-14 h-14 rounded-full bg-cardBg border border-frameBorder flex items-center justify-center mx-auto mb-4 text-accent">
              <Heart size={24} />
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brandText mb-2">
              Your Wishlist Is Waiting
            </h2>
            <p className="text-sm text-brandMuted mb-6 leading-relaxed">
              Tap the heart icon on any hand-knotted, hand-tufted, or handwoven carpet to save it
              here while you compare palettes and room sizes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/collections/all" className="btn-primary py-2.5 px-6 text-xs sm:text-sm">
                {t('exploreCarpets')}
              </Link>
              <Link href="/pages/custom-carpets" className="btn-outline py-2.5 px-6 text-xs sm:text-sm">
                {t('designCustomCarpet')}
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Wishlist Summary & Bulk Actions Toolbar */}
            <div className="bg-white border border-cardBorder p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 bg-cardBg border border-frameBorder px-3 py-1.5 text-xs font-bold text-brandText">
                  <Heart size={13} className="text-accent" fill="#800D18" />
                  {items.length} {items.length === 1 ? 'Saved Carpet' : 'Saved Carpets'}
                </span>
                <span className="text-xs sm:text-sm text-brandMuted">
                  Starting Total:{' '}
                  <strong className="text-brandText">{formatPrice(totalEstimate)}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {inStockItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAddAllToBag}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    <ShoppingBag size={14} /> {t('addAllToBag')} ({inStockItems.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleShareWishlist}
                  className="btn-outline py-2 px-3.5 text-xs"
                >
                  {copied ? <Check size={14} /> : <Share2 size={14} />}
                  <span>{copied ? 'Copied!' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearWishlist}
                  className="px-3.5 py-2 border border-frameBorder bg-white hover:border-red-600 hover:text-red-700 text-xs font-semibold text-brandMuted transition-colors"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Saved Carpets Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {paginatedItems.map((p) => (
                <WishlistItemCard key={p.id} product={p} />
              ))}
            </div>

            <div className="mt-5">
              <PaginationBar
                total={items.length}
                page={currentPage}
                pageSize={perPage}
                onPageChange={setPage}
                itemLabel="saved carpets"
              />
            </div>

            {/* Helpful Sizing & Bespoke Guidance Strip */}
            <div className="mt-8 bg-cardBg border border-cardBorder p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white border border-frameBorder flex items-center justify-center text-accent shrink-0">
                  <Sparkles size={18} />
                </div>
                <div>
                  <strong className="font-serif text-lg text-brandText block leading-snug">
                    Comparing Carpets for Your Room?
                  </strong>
                  <p className="text-xs text-brandMuted mt-0.5">
                    Check exact furniture proportions in our Size Guide or commission any saved
                    design in bespoke dimensions with zero extra fee.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <Link href="/pages/size-guide" className="btn-outline py-2 px-4 text-xs bg-white">
                  <Ruler size={13} /> Room Size Guide
                </Link>
                <Link href="/pages/custom-carpets" className="btn-dark py-2 px-4 text-xs">
                  Request Custom Size
                </Link>
              </div>
            </div>
          </>
        )}

        {/* Recommended From Our Atelier */}
        {recommended.length > 0 && (
          <section className="mt-12 pt-8 border-t border-cardBorder">
            <div className="flex items-end justify-between gap-3 mb-5 flex-wrap">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-accent">
                  Handpicked Weaves
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brandText">
                  You May Also Like
                </h2>
              </div>
              <Link href="/collections/all" className="text-xs font-bold text-accent underline">
                View All Carpets &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recommended.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
