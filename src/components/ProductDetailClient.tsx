'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ZoomIn,
  Star,
  Flame,
  Heart,
  RefreshCw,
  Eye,
  Truck,
  RotateCcw,
  Share2,
  X,
  Ruler,
  Layers,
} from 'lucide-react';
import {
  ProductItem,
  ASSETS,
  buildDefaultSizes,
  RUG_PAD_PRICE,
  TEXTURE_SWATCH_PRICE,
} from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/ProductCard';

interface Props {
  product: ProductItem;
  related: ProductItem[];
}

export const ProductDetailClient: React.FC<Props> = ({ product, related }) => {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlist, formatPrice } = useStore();

  const sizeOptions =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : buildDefaultSizes(product.price, product.compareAtPrice);

  const macroImg = product.macroImage || product.gallery[2] || product.image;
  const flatLayImg = product.flatLayImage || product.gallery[1] || product.image;
  const galleryItems = [
    { url: product.image, label: 'Room View' },
    { url: flatLayImg, label: 'Flat-Lay' },
    { url: macroImg, label: 'Macro Weave' },
    ...(product.gallery[3] ? [{ url: product.gallery[3], label: 'Detail' }] : []),
  ];

  const [activeImage, setActiveImage] = useState(galleryItems[0].url);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Brown');
  const [selectedSize, setSelectedSize] = useState(
    sizeOptions.find((s) => s.label.includes('8×10')) || sizeOptions[0]
  );
  const [includeRugPad, setIncludeRugPad] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'reviews'>('desc');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showSticky, setShowSticky] = useState(false);

  // Custom Size Calculator Modal
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customW, setCustomW] = useState(10);
  const [customL, setCustomL] = useState(14);
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custNotes, setCustNotes] = useState('');
  const [customSubmitted, setCustomSubmitted] = useState(false);
  const [customSubmitting, setCustomSubmitting] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  // Reviews
  const [reviews, setReviews] = useState<
    { _id: string; authorName: string; rating: number; headline?: string; comment: string; createdAt: string }[]
  >([]);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revHeadline, setRevHeadline] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revMsg, setRevMsg] = useState<string | null>(null);

  const perSqFt = product.price / 80; // base 8x10 = 80 sq ft
  const estimatedCustomPrice = Math.max(120, Math.round(customW * customL * perSqFt));

  useEffect(() => {
    setActiveImage(product.image);
    setSelectedColor(product.colors[0] || 'Brown');
    const opts =
      product.sizes && product.sizes.length > 0
        ? product.sizes
        : buildDefaultSizes(product.price, product.compareAtPrice);
    setSelectedSize(opts.find((s) => s.label.includes('8×10')) || opts[0]);
    setIncludeRugPad(false);
    setQty(1);
    window.scrollTo(0, 0);
    fetch(`/api/reviews?productId=${encodeURIComponent(product.id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.reviews)) setReviews(d.reviews);
      })
      .catch(() => {});
  }, [product]);

  useEffect(() => {
    const onScroll = () => setShowSticky(window.scrollY > 620);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isWishlisted = wishlist.includes(product.id);
  const currentPrice = selectedSize.price;
  const currentCompare = selectedSize.compareAtPrice;

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomSubmitting(true);
    setCustomError(null);
    try {
      const res = await fetch('/api/custom-size', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productTitle: product.title,
          widthFt: customW,
          lengthFt: customL,
          estimatedPrice: estimatedCustomPrice,
          customerName: custName,
          customerEmail: custEmail,
          notes: custNotes,
        }),
      });
      if (res.ok) {
        setCustomSubmitted(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setCustomError(data.error || 'Failed to submit custom size request.');
      }
    } catch {
      setCustomError('Network error while submitting request.');
    } finally {
      setCustomSubmitting(false);
    }
  };

  return (
    <div>
      <div className="max-w-site mx-auto px-6 py-4 text-xs text-brandMuted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/collections/all" className="hover:text-accent">
          Products
        </Link>{' '}
        / <span>{product.title}</span>
      </div>

      <section className="max-w-site mx-auto px-6 pb-10 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-11 items-start">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/3] sm:aspect-[4/5] lg:aspect-auto lg:h-[clamp(320px,calc(100svh-275px),480px)] bg-cardBg border border-cardBorder overflow-hidden mb-2.5">
            <Image
              src={activeImage}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              onError={() => setActiveImage(ASSETS.fallbackCarpet)}
            />
            <button
              type="button"
              aria-label="Zoom Image"
              onClick={() => setZoomOpen(true)}
              className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white border border-cardBorder flex items-center justify-center z-10"
            >
              <ZoomIn size={18} />
            </button>
            {activeImage === macroImg && (
              <span className="absolute bottom-3.5 left-3.5 bg-headerBg/85 text-white text-xs font-semibold px-3 py-1 rounded-[2px]">
                Macro Weave &amp; Knot Density Zoom
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {galleryItems.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImage(item.url)}
                className={`relative aspect-square bg-cardBg overflow-hidden ${
                  activeImage === item.url ? 'border-2 border-accent' : 'border border-cardBorder'
                }`}
              >
                <Image
                  src={item.url}
                  alt={`${product.title} ${item.label}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
                <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] py-0.5 text-center">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Buy Box */}
        <div>
          <div className="text-xs uppercase tracking-wider text-accent font-semibold mb-1">
            {product.material || 'Wool'} &bull; {product.weave || 'Hand-Knotted'} &bull;{' '}
            {product.room || 'Living Room'}
          </div>
          <h1 className="text-[26px] font-bold uppercase mb-2.5">{product.title}</h1>

          <div className="flex items-center gap-3 flex-wrap mb-3.5 text-[13px]">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill="#E53935" color="#E53935" />
              ))}
            </div>
            <span className="text-brandMuted">({product.reviewCount} review)</span>
            <span className="inline-flex items-center gap-1 font-semibold text-red-700">
              <Flame size={14} color="#E53935" /> {product.soldLast24h} sold in last 24 hours
            </span>
          </div>

          <div className="flex items-center gap-3 mb-3.5">
            <span className="text-2xl font-bold">
              {formatPrice(currentPrice + (includeRugPad ? RUG_PAD_PRICE : 0))}
            </span>
            {currentCompare && (
              <span className="text-base text-neutral-400 line-through">
                {formatPrice(currentCompare)}
              </span>
            )}
            {product.discountPercent && (
              <span className="bg-headerBg text-white text-[11px] font-bold px-2.5 py-0.5 rounded-[2px]">
                -{product.discountPercent}%
              </span>
            )}
          </div>

          <div className="flex gap-4 mb-4 text-[13px]">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="inline-flex items-center gap-1.5"
            >
              <Heart size={14} fill={isWishlisted ? '#6D5140' : 'none'} />{' '}
              {isWishlisted ? 'Wishlisted' : 'Add wishlist'}
            </button>
          </div>

          <div className="flex flex-col gap-2 text-sm text-brandMuted mb-4">
            {product.description.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {/* Multi-Size Variant Selector */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[13px]">
                Size: <strong>{selectedSize.label}</strong>
              </label>
              <button
                type="button"
                onClick={() => {
                  setCustomSubmitted(false);
                  setCustomModalOpen(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent underline"
              >
                <Ruler size={13} /> Request Custom Size
              </button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {sizeOptions.map((sz) => (
                <button
                  key={sz.label}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`px-3 py-1.5 border text-xs ${
                    selectedSize.label === sz.label
                      ? 'border-headerBg bg-headerBg text-white font-semibold'
                      : 'border-frameBorder bg-white'
                  }`}
                >
                  {sz.label} — {formatPrice(sz.price)}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div className="mb-4">
            <label className="block text-[13px] mb-2">
              Color: <strong>{selectedColor}</strong>
            </label>
            <div className="flex gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`px-3.5 py-1.5 border text-xs ${
                    selectedColor === c
                      ? 'border-headerBg bg-headerBg text-white'
                      : 'border-frameBorder bg-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* 1-Click Non-Slip Rug Pad Upsell */}
          <label className="flex items-center justify-between bg-cardBg border border-cardBorder p-3 mb-4 cursor-pointer">
            <div className="flex items-center gap-2.5 text-[13px]">
              <input
                type="checkbox"
                checked={includeRugPad}
                onChange={() => setIncludeRugPad(!includeRugPad)}
              />
              <div>
                <strong>Add Non-Slip Felt + Rubber Rug Pad</strong>
                <span className="block text-[11px] text-brandMuted">
                  Prevents slipping &amp; adds plush cushion
                </span>
              </div>
            </div>
            <strong className="text-sm text-accent">+{formatPrice(RUG_PAD_PRICE)}</strong>
          </label>

          <div className="flex items-center justify-between mb-3.5 text-[13px]">
            <span>
              Quantity: <strong>{product.inStock ? 'In Stock' : 'Out Of Stock'}</strong>
            </span>
            <div className="inline-flex items-center border border-frameBorder h-[32px]">
              <button
                type="button"
                className="w-7 h-full font-bold"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                -
              </button>
              <span className="min-w-[28px] text-center text-xs font-semibold">
                {String(qty).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="w-7 h-full font-bold"
                onClick={() => setQty(qty + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[13px] font-semibold mb-4">
            <Eye size={15} /> {product.viewingNow} people are viewing this right now
          </div>

          <div className="flex flex-col gap-2.5 mb-5">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() =>
                addToCart(
                  product,
                  selectedColor,
                  qty,
                  selectedSize.label,
                  selectedSize.price,
                  includeRugPad,
                  false
                )
              }
              className="w-full py-3 bg-[#e9e6e1] border border-frameBorder text-sm font-bold uppercase hover:bg-accent hover:text-white hover:border-accent transition-colors"
            >
              {product.inStock ? 'Add To Cart' : 'Out Of Stock'}
            </button>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => {
                addToCart(
                  product,
                  selectedColor,
                  qty,
                  selectedSize.label,
                  selectedSize.price,
                  includeRugPad,
                  false
                );
                router.push('/cart');
              }}
              className="btn-dark w-full"
            >
              BUY IT NOW
            </button>
            <button
              type="button"
              onClick={() =>
                addToCart(
                  product,
                  selectedColor,
                  1,
                  '12×12" Swatch',
                  TEXTURE_SWATCH_PRICE,
                  false,
                  true
                )
              }
              className="btn-outline w-full text-xs py-2.5"
            >
              <Layers size={14} /> Order a 12×12&quot; Texture Swatch ({formatPrice(TEXTURE_SWATCH_PRICE)})
            </button>
          </div>

          <div className="border-y border-cardBorder py-3.5 flex flex-col gap-2 text-[13px] text-brandMuted mb-3.5">
            <p className="flex items-center gap-2 flex-wrap">
              <Truck size={15} className="shrink-0" />{' '}
              <span>
                <strong>Estimated Delivery:</strong> 4–6 business days (insured express){' '}
                <Link href="/pages/shipping" className="text-accent underline ml-1">
                  Shipping Policy
                </Link>
              </span>
            </p>
            <p className="flex items-center gap-2 flex-wrap">
              <RotateCcw size={15} className="shrink-0" />{' '}
              <span>
                30-day risk-free home trial.{' '}
                <Link href="/pages/returns" className="text-accent underline ml-1">
                  Returns Policy
                </Link>
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3.5 text-[13px] flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Share2 size={14} /> Share:
            </span>
            <button
              type="button"
              onClick={() => {
                const url = encodeURIComponent(window.location.href);
                const text = encodeURIComponent(`Check out ${product.title} at Bhadohi Looms`);
                window.open(`https://wa.me/?text=${text}%20${url}`, '_blank', 'noopener,noreferrer');
              }}
              className="text-brandMuted underline hover:text-accent"
            >
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => {
                const url = encodeURIComponent(window.location.href);
                window.open(
                  `https://www.facebook.com/sharer/sharer.php?u=${url}`,
                  '_blank',
                  'noopener,noreferrer'
                );
              }}
              className="text-brandMuted underline hover:text-accent"
            >
              Facebook
            </button>
            <button
              type="button"
              onClick={() => {
                const url = encodeURIComponent(window.location.href);
                window.open(
                  `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
                  '_blank',
                  'noopener,noreferrer'
                );
              }}
              className="text-brandMuted underline hover:text-accent"
            >
              LinkedIn
            </button>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(window.location.href).catch(() => {})}
              className="text-accent font-semibold underline"
            >
              Copy Link
            </button>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="max-w-site mx-auto px-6 pb-14">
        <div className="flex gap-7 border-b border-cardBorder mb-5">
          {[
            { id: 'desc' as const, label: 'Description' },
            { id: 'reviews' as const, label: `Reviews (${product.reviewCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-2.5 px-1 text-[15px] font-bold border-b-2 ${
                activeTab === tab.id
                  ? 'text-accent border-accent'
                  : 'text-brandMuted border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white border border-cardBorder p-6 text-sm text-brandMuted">
          {activeTab === 'desc' ? (
            <div>
              {product.description.map((p, idx) => (
                <p key={idx} className="mb-2">
                  {p}
                </p>
              ))}
              <ul className="mt-3 list-disc pl-5 space-y-1">
                <li>Material: {product.material || '100% Natural Wool'}</li>
                <li>Weave Construction: {product.weave || 'Hand-Knotted'}</li>
                <li>Recommended Room: {product.room || 'Living Room'}</li>
                <li>Available Sizes: {sizeOptions.map((s) => s.label).join(', ')} + Custom</li>
              </ul>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 items-start">
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-brandMuted">
                    No customer reviews yet. Be the first to review {product.title}!
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev._id} className="border-b border-cardBorder pb-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex gap-0.5">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} size={13} fill="#800D18" color="#800D18" />
                          ))}
                        </div>
                        <span className="text-[11px] text-brandMuted">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <strong className="text-brandText block">
                        {rev.authorName}
                        {rev.headline ? ` — ${rev.headline}` : ''}
                      </strong>
                      <p className="mt-1">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setRevSubmitting(true);
                  setRevMsg(null);
                  try {
                    const res = await fetch('/api/reviews', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        productId: product.id,
                        authorName: revName,
                        rating: revRating,
                        headline: revHeadline,
                        comment: revComment,
                      }),
                    });
                    if (res.ok) {
                      const data = await res.json();
                      setReviews((prev) => [data.review, ...prev]);
                      setRevName('');
                      setRevHeadline('');
                      setRevComment('');
                      setRevMsg('Thank you! Your review has been published.');
                    }
                  } finally {
                    setRevSubmitting(false);
                  }
                }}
                className="bg-pageBg border border-cardBorder p-4 flex flex-col gap-2.5"
              >
                <h4 className="text-sm font-bold text-brandText">Write a Review</h4>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  className="p-2 border border-frameBorder bg-white text-xs"
                />
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="p-2 border border-frameBorder bg-white text-xs"
                >
                  <option value={5}>★★★★★ (5 Stars)</option>
                  <option value={4}>★★★★☆ (4 Stars)</option>
                  <option value={3}>★★★☆☆ (3 Stars)</option>
                  <option value={2}>★★☆☆☆ (2 Stars)</option>
                  <option value={1}>★☆☆☆☆ (1 Star)</option>
                </select>
                <input
                  type="text"
                  placeholder="Headline (optional)"
                  value={revHeadline}
                  onChange={(e) => setRevHeadline(e.target.value)}
                  className="p-2 border border-frameBorder bg-white text-xs"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Share your experience with weave, color, and comfort..."
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  className="p-2 border border-frameBorder bg-white text-xs"
                />
                {revMsg && <p className="text-xs text-green-700">{revMsg}</p>}
                <button type="submit" disabled={revSubmitting} className="btn-primary py-2 text-xs">
                  {revSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      <div className="fringe-divider" />

      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <div className="text-center max-w-[640px] mx-auto mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-2">
            TRENDING PRODUCTS
          </p>
          <h2 className="text-3xl font-bold text-brandText">Top-Selling Carpets</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      {/* Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-6"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            className="absolute top-5 right-6 text-white"
            onClick={() => setZoomOpen(false)}
          >
            <X size={24} />
          </button>
          <img
            src={activeImage}
            alt={product.title}
            className="max-h-[90vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Custom Size Modal / Calculator */}
      {customModalOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-5"
          onClick={() => setCustomModalOpen(false)}
        >
          <div
            className="bg-white max-w-lg w-full p-7 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="absolute top-4 right-4"
              onClick={() => setCustomModalOpen(false)}
            >
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold mb-1">Custom Size Calculator</h3>
            <p className="text-xs text-brandMuted mb-4">
              Commission <strong>{product.title}</strong> to your exact room dimensions.
            </p>

            {customSubmitted ? (
              <div className="bg-pageBg border border-cardBorder p-5 text-center">
                <p className="font-bold mb-1">Custom Size Request Sent!</p>
                <p className="text-xs text-brandMuted">
                  Our master weavers will confirm loom lead time within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCustomSubmit} className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Width (ft)</label>
                    <input
                      type="number"
                      min={2}
                      max={30}
                      value={customW}
                      onChange={(e) => setCustomW(Number(e.target.value) || 2)}
                      className="w-full p-2 border border-frameBorder text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Length (ft)</label>
                    <input
                      type="number"
                      min={2}
                      max={40}
                      value={customL}
                      onChange={(e) => setCustomL(Number(e.target.value) || 2)}
                      className="w-full p-2 border border-frameBorder text-sm"
                    />
                  </div>
                </div>

                <div className="bg-pageBg border border-cardBorder p-3 flex justify-between items-center text-sm">
                  <span>
                    Area: <strong>{customW * customL} sq ft</strong>
                  </span>
                  <span>
                    Estimated Price: <strong className="text-accent">{formatPrice(estimatedCustomPrice)}</strong>
                  </span>
                </div>

                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="p-2.5 border border-frameBorder text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  className="p-2.5 border border-frameBorder text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Optional notes (fringe, pile height, room)..."
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                  className="p-2.5 border border-frameBorder text-sm"
                />
                {customError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2">
                    {customError}
                  </p>
                )}
                <button type="submit" disabled={customSubmitting} className="btn-primary w-full">
                  {customSubmitting ? 'Submitting...' : 'Submit Custom Size Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Sticky Add-to-Cart Bar */}
      {showSticky && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-frameBorder shadow-2xl py-2.5 z-30">
          <div className="max-w-site mx-auto px-6 flex items-center justify-between gap-4">
            <div className="hidden md:flex items-center gap-3">
              <img src={product.image} alt={product.title} className="w-11 h-12 object-cover" />
              <div>
                <strong className="block text-sm">{product.title}</strong>
                <span className="text-[13px] text-accent font-bold">
                  {formatPrice(currentPrice)} &bull; {selectedSize.label}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 w-full md:w-auto justify-between">
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                aria-label="Select Color"
                className="h-[34px] px-2.5 border border-frameBorder text-xs"
              >
                {product.colors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn-dark py-2 px-5 text-xs"
                onClick={() =>
                  addToCart(
                    product,
                    selectedColor,
                    qty,
                    selectedSize.label,
                    selectedSize.price,
                    includeRugPad,
                    false
                  )
                }
              >
                ADD TO CART
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
