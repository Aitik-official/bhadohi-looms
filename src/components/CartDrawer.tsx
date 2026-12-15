'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Trash2, FileText, Truck, Check } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ASSETS, RUG_PAD_PRICE } from '@/data/catalog';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQty,
    toggleRugPad,
    removeFromCart,
    cartSubtotal,
    formatPrice,
  } = useStore();
  const [activeTool, setActiveTool] = useState<'note' | 'shipping' | null>(null);
  const [note, setNote] = useState('');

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
        <div className="flex items-center justify-between px-5 py-4 border-b border-cardBorder">
          <h3 className="text-base font-bold">Shopping Cart</h3>
          <button type="button" onClick={() => setIsCartOpen(false)} aria-label="Close Cart">
            <X size={20} />
          </button>
        </div>

        <div className="px-5 py-3 bg-pageBg border-b border-cardBorder">
          <p className="flex items-center gap-1.5 text-xs font-semibold mb-2">
            <Check size={14} /> Congratulations! You&apos;ve got Free Shipping!
          </p>
          <div className="w-full h-1.5 bg-[#ded9d2] rounded-full overflow-hidden">
            <div className="h-full bg-accent w-full" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="text-center py-10 flex flex-col gap-4 items-center text-brandMuted">
              <p>Your shopping cart is currently empty.</p>
              <Link
                href="/collections/all"
                className="btn-primary"
                onClick={() => setIsCartOpen(false)}
              >
                Explore Carpets
              </Link>
            </div>
          ) : (
            cart.map((line) => (
              <div
                key={`${line.product.id}-${line.color}-${line.size}-${Boolean(line.isSwatch)}`}
                className="flex gap-3.5 pb-4 mb-4 border-b border-[#f0ece6]"
              >
                <img
                  src={line.product.image}
                  alt={line.product.title}
                  className="w-20 h-24 object-cover bg-cardBg shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                  }}
                />
                <div className="flex-1">
                  <Link
                    href={`/products/${line.product.slug}`}
                    className="text-sm font-bold block mb-0.5 hover:text-accent"
                    onClick={() => setIsCartOpen(false)}
                  >
                    {line.product.title} {line.isSwatch ? '(Texture Swatch)' : ''}
                  </Link>
                  <div className="text-xs text-brandMuted mb-1">
                    Color: {line.color} &bull; Size: {line.size}
                  </div>
                  <div className="text-[13px] font-bold mb-2">
                    {formatPrice(line.unitPrice + (line.includeRugPad ? RUG_PAD_PRICE : 0))}
                  </div>

                  {!line.isSwatch && (
                    <label className="flex items-center gap-2 text-[11px] bg-pageBg border border-cardBorder px-2 py-1.5 mb-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(line.includeRugPad)}
                        onChange={() => toggleRugPad(line.product.id, line.color, line.size)}
                      />
                      <span>
                        Add Non-Slip Rug Pad (+{formatPrice(RUG_PAD_PRICE)})
                      </span>
                    </label>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-frameBorder h-[30px]">
                      <button
                        type="button"
                        className="w-7 h-full font-bold"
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
                        className="w-7 h-full font-bold"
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
                      className="text-brandMuted hover:text-red-700"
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
          <div className="border-t border-cardBorder px-5 pt-4 pb-5 bg-white">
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
                  placeholder="Add delivery instructions or custom sizing notes..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
            )}

            {activeTool === 'shipping' && (
              <p className="mb-3 text-xs text-brandMuted">
                Express insured carpet delivery: <strong>Free (4–6 business days)</strong>
              </p>
            )}

            <div className="flex justify-between items-center text-sm py-2.5">
              <span>SUBTOTAL:</span>
              <strong>{formatPrice(cartSubtotal)}</strong>
            </div>

            <div className="flex flex-col gap-2">
              <Link
                href="/cart"
                className="btn-outline w-full text-center"
                onClick={() => setIsCartOpen(false)}
              >
                VIEW CART
              </Link>
              <Link
                href="/cart"
                className="btn-dark w-full text-center"
                onClick={() => setIsCartOpen(false)}
              >
                CHECK OUT
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
