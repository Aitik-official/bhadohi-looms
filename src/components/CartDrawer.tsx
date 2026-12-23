'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Trash2, FileText, Truck, Check, Heart, Ruler, Scissors, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ASSETS } from '@/data/catalog';
import { optimizeCloudinaryUrl } from '@/lib/catalogQueries';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    wishlist,
    isCartOpen,
    setIsCartOpen,
    updateQty,
    toggleRugPad,
    removeFromCart,
    cartSubtotal,
    orderNote,
    setOrderNote,
    rugPadPriceUsd,
    commerceConfig,
    formatPrice,
    t,
  } = useStore();
  const [activeTool, setActiveTool] = useState<'note' | 'shipping' | null>(null);

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex justify-end"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        className="w-[410px] max-w-full h-full bg-white flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-cardBorder">
          <h3 className="text-base font-bold">{t('shoppingCart')}</h3>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Cart"
            className="p-2 -mr-2 rounded hover:bg-pageBg"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 sm:px-5 py-3 bg-pageBg border-b border-cardBorder">
          <p className="flex items-center gap-1.5 text-xs font-semibold mb-2">
            <Check size={14} className="shrink-0" /> Congratulations! You&apos;ve got Free Shipping!
          </p>
          <div className="w-full h-1.5 bg-[#ded9d2] rounded-full overflow-hidden">
            <div className="h-full bg-accent w-full" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4">
          {cart.length === 0 ? (
            <div className="py-8 flex flex-col gap-5 items-center text-center text-brandMuted">
              <div className="w-12 h-12 rounded-full bg-cardBg border border-cardBorder flex items-center justify-center text-accent">
                <ShoppingBag size={22} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-brandText">{t('cartEmpty')}</p>
                <p className="text-xs text-brandMuted max-w-[260px]">
                  Discover hand-knotted New Zealand wool weaves or revisit your saved favorites.
                </p>
              </div>
              <Link
                href="/collections/all"
                className="btn-primary w-full text-xs py-2.5"
                onClick={() => setIsCartOpen(false)}
              >
                {t('exploreCarpets')}
              </Link>

              <div className="w-full border-t border-cardBorder pt-4 space-y-2 text-left text-xs">
                <span className="block text-[10px] uppercase tracking-wider font-bold text-brandMuted">
                  Quick Shortcuts
                </span>
                {wishlist.length > 0 && (
                  <Link
                    href="/pages/wishlist"
                    onClick={() => setIsCartOpen(false)}
                    className="flex items-center justify-between p-2.5 bg-pageBg border border-cardBorder rounded-[3px] text-brandText hover:border-accent font-semibold"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Heart size={13} className="text-accent" /> Saved in Wishlist
                    </span>
                    <span className="text-accent">{wishlist.length} &rarr;</span>
                  </Link>
                )}
                <Link
                  href="/collections/best-seller"
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center justify-between p-2.5 bg-pageBg border border-cardBorder rounded-[3px] text-brandText hover:border-accent font-semibold"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles size={13} className="text-accent" /> Browse Bestsellers
                  </span>
                  <span>&rarr;</span>
                </Link>
                <Link
                  href="/pages/size-guide"
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center justify-between p-2.5 bg-pageBg border border-cardBorder rounded-[3px] text-brandText hover:border-accent font-semibold"
                >
                  <span className="inline-flex items-center gap-2">
                    <Ruler size={13} className="text-accent" /> Room Size Guide
                  </span>
                  <span>&rarr;</span>
                </Link>
                <Link
                  href="/pages/custom-carpets"
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center justify-between p-2.5 bg-pageBg border border-cardBorder rounded-[3px] text-brandText hover:border-accent font-semibold"
                >
                  <span className="inline-flex items-center gap-2">
                    <Scissors size={13} className="text-accent" /> Design a Custom Carpet
                  </span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>
          ) : (
            cart.map((line) => (
              <div
                key={`${line.product.id}-${line.color}-${line.size}-${Boolean(line.isSwatch)}`}
                className="flex gap-3.5 pb-4 mb-4 border-b border-[#f0ece6]"
              >
                <img
                  src={optimizeCloudinaryUrl(line.product.image, 200)}
                  alt={line.product.title}
                  loading="lazy"
                  className="w-20 h-24 object-cover bg-cardBg shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                  }}
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${line.product.slug}`}
                    className="text-sm font-bold block mb-0.5 hover:text-accent break-words"
                    onClick={() => setIsCartOpen(false)}
                  >
                    {line.product.title} {line.isSwatch ? '(Texture Swatch)' : ''}
                  </Link>
                  <div className="text-xs text-brandMuted mb-1">
                    Color: {line.color} &bull; Size: {line.size}
                  </div>
                  <div className="text-[13px] font-bold mb-2">
                    {formatPrice(line.unitPrice + (line.includeRugPad ? rugPadPriceUsd : 0))}
                  </div>

                  {!line.isSwatch && (
                    <label className="flex items-center gap-2 text-[11px] bg-pageBg border border-cardBorder px-2 py-1.5 mb-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(line.includeRugPad)}
                        onChange={() => toggleRugPad(line.product.id, line.color, line.size)}
                      />
                      <span>
                        Add Non-Slip Carpet Pad (+{formatPrice(rugPadPriceUsd)})
                      </span>
                    </label>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-frameBorder h-[34px]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        className="w-8 h-full font-bold"
                        onClick={() =>
                          updateQty(
                            line.product.id,
                            line.color,
                            line.size,
                            line.quantity - 1,
                            line.isSwatch
                          )
                        }
                      >
                        -
                      </button>
                      <span className="min-w-[28px] text-center text-xs font-semibold">
                        {String(line.quantity).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        className="w-8 h-full font-bold"
                        onClick={() =>
                          updateQty(
                            line.product.id,
                            line.color,
                            line.size,
                            line.quantity + 1,
                            line.isSwatch
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() =>
                        removeFromCart(line.product.id, line.color, line.size, line.isSwatch)
                      }
                      className="p-2 -mr-1 text-brandMuted hover:text-red-700"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-cardBorder px-4 sm:px-5 pt-4 pb-5 bg-white">
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { key: 'note' as const, label: 'Note', icon: <FileText size={15} /> },
                { key: 'shipping' as const, label: 'Shipping', icon: <Truck size={15} /> },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTool(activeTool === t.key ? null : t.key)}
                  className={`flex items-center justify-center gap-1.5 py-2 border text-xs font-semibold ${
                    activeTool === t.key
                      ? 'border-accent text-accent bg-pageBg'
                      : 'border-cardBorder bg-pageBg'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {activeTool === 'note' && (
              <div className="mb-3">
                <textarea
                  rows={2}
                  placeholder="Add delivery instructions, gift message, or weave notes (syncs to checkout)..."
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
            )}

            {activeTool === 'shipping' && (
              <p className="mb-3 text-xs text-brandMuted">
                Express insured carpet delivery:{' '}
                <strong>
                  {commerceConfig.shippingFeeInr > 0 && commerceConfig.freeShippingThresholdInr > 0
                    ? `Free above ₹${commerceConfig.freeShippingThresholdInr.toLocaleString('en-IN')}`
                    : commerceConfig.shippingFeeInr > 0
                    ? `₹${commerceConfig.shippingFeeInr.toLocaleString('en-IN')}`
                    : 'Free'}{' '}
                  ({commerceConfig.deliveryWindowText})
                </strong>
              </p>
            )}

            <div className="flex justify-between items-center text-sm py-2.5">
              <span className="uppercase">{t('subtotalLabel')}:</span>
              <strong>{formatPrice(cartSubtotal)}</strong>
            </div>

            <div className="flex flex-col gap-2">
              <Link
                href="/cart"
                className="btn-outline w-full text-center"
                onClick={() => setIsCartOpen(false)}
              >
                {t('viewCart')}
              </Link>
              <Link
                href="/cart"
                className="btn-dark w-full text-center"
                onClick={() => setIsCartOpen(false)}
              >
                {t('checkoutBtn')}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
