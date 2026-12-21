'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Star } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ASSETS, buildDefaultSizes } from '@/data/catalog';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart, formatPrice } = useStore();
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedColor(quickViewProduct.colors[0] || 'Brown');
    const opts =
      quickViewProduct.sizes && quickViewProduct.sizes.length > 0
        ? quickViewProduct.sizes
        : buildDefaultSizes(quickViewProduct.price, quickViewProduct.compareAtPrice);
    const defaultIdx = opts.findIndex((s) => s.label === quickViewProduct.size);
    setSelectedSizeIdx(defaultIdx >= 0 ? defaultIdx : 0);
    setQty(1);
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const sizeOptions =
    quickViewProduct.sizes && quickViewProduct.sizes.length > 0
      ? quickViewProduct.sizes
      : buildDefaultSizes(quickViewProduct.price, quickViewProduct.compareAtPrice);
  const activeSize = sizeOptions[selectedSizeIdx] || sizeOptions[0];
  const activeColor = selectedColor || quickViewProduct.colors[0] || 'Brown';

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-5"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="bg-white max-w-[820px] w-full relative p-4 sm:p-7 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="absolute top-2.5 right-2.5 p-2 rounded hover:bg-pageBg z-10"
          aria-label="Close Quick View"
          onClick={() => setQuickViewProduct(null)}
        >
          <X size={20} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-7">
          <div className="aspect-[4/3] md:aspect-[4/5] bg-cardBg overflow-hidden">
            <img
              src={quickViewProduct.image}
              alt={quickViewProduct.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
              }}
            />
          </div>
          <div>
            <span className="text-[11px] uppercase text-brandMuted">{quickViewProduct.vendor}</span>
            <h2 className="text-xl font-bold mt-1 mb-2">{quickViewProduct.title}</h2>
            <div className="flex items-center gap-2 text-xs text-brandMuted mb-3">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={i < Math.round(quickViewProduct.rating || 5) ? '#E53935' : 'none'}
                    color="#E53935"
                  />
                ))}
              </div>
              <span>({quickViewProduct.reviewCount} reviews)</span>
            </div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="text-xl font-bold">{formatPrice(activeSize.price)}</span>
              {activeSize.compareAtPrice && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatPrice(activeSize.compareAtPrice)}
                </span>
              )}
            </div>
            <p className="text-[13px] text-brandMuted mb-2.5">
              {quickViewProduct.description?.[0] || ''}
            </p>
            <div className="mb-3.5">
              <span className="block text-[13px] font-semibold mb-2">
                Size: {activeSize.label}
              </span>
              <div className="flex gap-1.5 flex-wrap">
                {sizeOptions.map((sz, idx) => (
                  <button
                    key={sz.label}
                    type="button"
                    onClick={() => setSelectedSizeIdx(idx)}
                    className={`px-2.5 py-1 border text-xs ${
                      selectedSizeIdx === idx
                        ? 'border-headerBg bg-headerBg text-white'
                        : 'border-frameBorder bg-white'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <span className="block text-[13px] font-semibold mb-2">Color: {activeColor}</span>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3.5 py-1.5 border text-xs ${
                      activeColor === c
                        ? 'border-headerBg bg-headerBg text-white'
                        : 'border-frameBorder bg-white'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 items-center mb-3.5">
              <div className="inline-flex items-center border border-frameBorder h-[40px]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  className="w-9 h-full font-bold"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                >
                  -
                </button>
                <span className="min-w-[30px] text-center text-xs font-semibold">
                  {String(qty).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  className="w-9 h-full font-bold"
                  onClick={() => setQty(qty + 1)}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="btn-dark flex-1 sm:flex-initial px-5 sm:px-7 py-2.5 sm:py-3"
                disabled={!quickViewProduct.inStock}
                onClick={() => {
                  addToCart(quickViewProduct, activeColor, qty, activeSize.label, activeSize.price);
                  setQuickViewProduct(null);
                }}
              >
                {quickViewProduct.inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
              </button>
            </div>

            <Link
              href={`/products/${quickViewProduct.slug}`}
              className="text-[13px] font-semibold text-accent underline"
              onClick={() => setQuickViewProduct(null)}
            >
              View Full Product Details &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
