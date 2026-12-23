'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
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
  Phone,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  FileText,
  Info,
} from 'lucide-react';
import {
  ProductItem,
  ASSETS,
  DEFAULT_FOOTER,
  buildDefaultSizes,
} from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import { optimizeCloudinaryUrl } from '@/lib/catalogQueries';
import { ProductCard } from '@/components/ProductCard';
import { EnquiryAuthGate } from '@/components/EnquiryAuthGate';

interface Props {
  product: ProductItem;
  related: ProductItem[];
}

export const ProductDetailClient: React.FC<Props> = ({ product, related }) => {
  const router = useRouter();
  const {
    addToCart,
    toggleWishlist,
    wishlist,
    formatPrice,
    currencies,
    customer,
    customerLoaded,
    footerConfig,
    commerceConfig,
    rugPadPriceUsd,
    swatchPriceUsd,
    t,
  } = useStore();
  const supportPhone = footerConfig.phone || DEFAULT_FOOTER.phone;
  const supportEmail = footerConfig.email || DEFAULT_FOOTER.email;
  const inrRate = currencies.find((c) => c.code === 'INR')?.rateFromUsd || 84;

  const sizeOptions =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : buildDefaultSizes(product.price, product.compareAtPrice);

  const macroImg = product.macroImage || product.gallery[2] || product.image;
  const flatLayImg = product.flatLayImage || product.gallery[1] || product.image;
  const galleryItems = [
    { url: product.image, label: 'Room View' },
    ...(flatLayImg && flatLayImg !== product.image ? [{ url: flatLayImg, label: 'Flat-Lay' }] : []),
    ...(macroImg && macroImg !== product.image && macroImg !== flatLayImg
      ? [{ url: macroImg, label: 'Macro Weave' }]
      : []),
    ...product.gallery
      .filter((u) => u && u !== product.image && u !== flatLayImg && u !== macroImg)
      .map((u, idx) => ({ url: u, label: `View ${idx + 4}` })),
  ];

  const [activeImage, setActiveImage] = useState(galleryItems[0].url);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Brown');
  const [selectedSize, setSelectedSize] = useState(
    sizeOptions.find((s) => s.label === product.size) || sizeOptions[0]
  );
  const [includeRugPad, setIncludeRugPad] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'care' | 'shipping' | 'additional' | 'reviews'>('desc');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showSticky, setShowSticky] = useState(false);

  // Custom Size Calculator Modal
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customW, setCustomW] = useState(10);
  const [customL, setCustomL] = useState(14);
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custNotes, setCustNotes] = useState('');
  const [customSubmitted, setCustomSubmitted] = useState(false);
  const [customSubmitting, setCustomSubmitting] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  // Reviews
  const [reviews, setReviews] = useState<
    {
      _id: string;
      authorName: string;
      rating: number;
      headline?: string;
      comment: string;
      adminReply?: string;
      createdAt: string;
    }[]
  >([]);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revHeadline, setRevHeadline] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revMsg, setRevMsg] = useState<string | null>(null);

  const sizeDimMatch = product.size.match(/(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)/);
  const baseSqFt = sizeDimMatch
    ? Math.max(1, Number(sizeDimMatch[1]) * Number(sizeDimMatch[2]))
    : 80;
  const perSqFt = product.price / baseSqFt;
  const estimatedCustomPrice = Math.max(20, customW * customL * perSqFt);

  useEffect(() => {
    setActiveImage(product.image);
    setSelectedColor(product.colors[0] || 'Brown');
    const opts =
      product.sizes && product.sizes.length > 0
        ? product.sizes
        : buildDefaultSizes(product.price, product.compareAtPrice);
    setSelectedSize(opts.find((s) => s.label === product.size) || opts[0]);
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
    if (customer) {
      setCustName((prev) => prev || customer.name || '');
      setCustEmail((prev) => prev || customer.email || '');
      setCustPhone((prev) => prev || customer.phone || '');
      setRevName((prev) => prev || customer.name || '');
    }
  }, [customer]);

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
          customerPhone: custPhone,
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
      <div className="max-w-site mx-auto px-4 sm:px-6 py-4 text-xs text-brandMuted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/collections/all" className="hover:text-accent">
          Products
        </Link>{' '}
        / <span>{product.title}</span>
      </div>

      <section className="max-w-site mx-auto px-4 sm:px-6 pb-10 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-7 lg:gap-x-11 lg:gap-y-5 items-start">
        {/* Gallery */}
        <div className="lg:col-start-1 lg:row-start-1">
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
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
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
                <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] py-0.5 px-1 text-center truncate">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Buy Box */}
        <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <div className="text-xs uppercase tracking-wider text-accent font-semibold mb-1">
            {product.material || 'Wool'} &bull; {product.weave || 'Hand-Knotted'} &bull;{' '}
            {product.room || 'Living Room'}
          </div>
          <h1 className="text-xl sm:text-2xl md:text-[26px] font-bold uppercase mb-2.5">{product.title}</h1>

          <div className="flex items-center gap-3 flex-wrap mb-3.5 text-[13px]">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  fill={i < Math.round(product.rating || 5) ? '#E53935' : 'none'}
                  color="#E53935"
                />
              ))}
            </div>
            <span className="text-brandMuted">({product.reviewCount} review)</span>
            <span className="inline-flex items-center gap-1 font-semibold text-red-700">
              <Flame size={14} color="#E53935" /> {product.soldLast24h} sold in last 24 hours
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-3.5">
            <span className="text-2xl font-bold">
              {formatPrice(currentPrice + (includeRugPad ? rugPadPriceUsd : 0))}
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
              {t('colorLabel')}: <strong>{selectedColor}</strong>
            </label>
            <div className="flex flex-wrap gap-2">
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

          {/* 1-Click Non-Slip Carpet Pad Upsell */}
          <label className="flex items-center justify-between gap-3 bg-cardBg border border-cardBorder p-3 mb-4 cursor-pointer">
            <div className="flex items-center gap-2.5 text-[13px] min-w-0">
              <input
                type="checkbox"
                checked={includeRugPad}
                onChange={() => setIncludeRugPad(!includeRugPad)}
                className="shrink-0"
              />
              <div className="min-w-0">
                <strong>Add Non-Slip Felt + Rubber Carpet Pad</strong>
                <span className="block text-[11px] text-brandMuted">
                  Prevents slipping &amp; adds plush cushion
                </span>
              </div>
            </div>
            <strong className="text-sm text-accent shrink-0">+{formatPrice(rugPadPriceUsd)}</strong>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 text-[13px]">
            <span>
              Quantity: <strong>{product.inStock ? 'In Stock' : 'Out Of Stock'}</strong>
            </span>
            <div className="inline-flex items-center border border-frameBorder h-[36px]">
              <button
                type="button"
                aria-label="Decrease quantity"
                className="w-8 h-full font-bold"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                -
              </button>
              <span className="min-w-[28px] text-center text-xs font-semibold">
                {String(qty).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                className="w-8 h-full font-bold"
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
              {product.inStock ? t('addToCart') : t('outOfStock')}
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
              {t('buyItNow')}
            </button>
            <button
              type="button"
              onClick={() =>
                addToCart(
                  product,
                  selectedColor,
                  1,
                  '12×12" Swatch',
                  swatchPriceUsd,
                  false,
                  true
                )
              }
              className="btn-outline w-full text-xs py-2.5"
            >
              <Layers size={14} /> {t('orderSwatch')} ({formatPrice(swatchPriceUsd)})
            </button>
          </div>

          <div className="border-y border-cardBorder py-3.5 flex flex-col gap-2 text-[13px] text-brandMuted mb-3.5">
            <p className="flex items-start gap-2">
              <Truck size={15} className="shrink-0 mt-0.5" />
              <span className="flex-1 min-w-0">
                <strong>Estimated Delivery:</strong> {commerceConfig.deliveryWindowText}{' '}
                <Link href="/pages/shipping" className="text-accent underline ml-1">
                  Shipping Policy
                </Link>
              </span>
            </p>
            <p className="flex items-start gap-2">
              <RotateCcw size={15} className="shrink-0 mt-0.5" />
              <span className="flex-1 min-w-0">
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

        {/* Left Column Below Gallery: Craftsmanship Specs, Badges & Concierge */}
        <div className="lg:col-start-1 lg:row-start-2 flex flex-col gap-4">
          {/* Craftsmanship Spec Tiles (2x3 Heritage Grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              {
                label: 'Rate / Sq.Ft.',
                value: (() => {
                  if (!product.psft) return `${formatPrice(perSqFt)} / SQFT`;
                  const match = product.psft.match(/[\d,.]+/);
                  const numericInr = match ? Number(match[0].replace(/,/g, '')) : NaN;
                  if (Number.isFinite(numericInr) && numericInr > 0) {
                    return `${formatPrice(numericInr / inrRate)} / SQFT`;
                  }
                  return product.psft;
                })(),
              },
              { label: 'Fiber Material', value: product.material || 'Wool' },
              { label: 'Weave Craft', value: product.weave || 'Hand-Tufted' },
              { label: 'Surface Texture', value: product.texture || 'Plush & Soft' },
              { label: 'Pile Profile', value: product.pileThickness || '8/12mm' },
              { label: 'Ideal Space', value: product.room || 'Living Room' },
            ].map((spec) => (
              <div
                key={spec.label}
                className="bg-cardBg/80 border border-cardBorder px-3 py-2.5 rounded-[2px] min-w-0"
              >
                <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-brandMuted">
                  {spec.label}
                </span>
                <strong className="block text-xs font-bold text-brandText mt-0.5 truncate">
                  {spec.value}
                </strong>
              </div>
            ))}
          </div>

          {/* Atelier Promise Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            {(product.highlights && product.highlights.length > 0
              ? product.highlights.slice(0, 4)
              : ['Customized', 'Easy Maintenance', 'Free Delivery']
            ).map((badge, i) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1.5 bg-pageBg border border-frameBorder px-3 py-1 text-[11px] font-semibold text-brandText rounded-full"
              >
                {i === 0 ? (
                  <Sparkles size={12} className="text-accent" />
                ) : i === 1 ? (
                  <ShieldCheck size={12} className="text-accent" />
                ) : (
                  <Truck size={12} className="text-accent" />
                )}
                <span>{badge}</span>
              </span>
            ))}
          </div>

          {/* Walnut Atelier Concierge Banner */}
          <div className="bg-headerBg text-white border border-gold/40 p-4 rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gold">
                Bhadohi Atelier Concierge
              </span>
              <strong className="font-serif text-lg font-bold text-white leading-snug block mt-0.5">
                Personal Sizing &amp; Shade Consultation
              </strong>
              <p className="text-[11px] text-white/75 mt-0.5">
                Speak directly with our master weavers for bespoke dimensions or yarn swatches.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                aria-label="Call Atelier"
                className="w-9 h-9 rounded-[2px] bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-gold hover:border-gold transition-colors"
              >
                <Phone size={15} />
              </a>
              <a
                href={`https://wa.me/${supportPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi, I would like carpet guidance for ${product.title}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Atelier"
                className="w-9 h-9 rounded-[2px] bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-gold hover:border-gold transition-colors"
              >
                <MessageCircle size={15} />
              </a>
              <Link
                href="/pages/custom-carpets"
                className="px-3.5 py-2 bg-gold hover:bg-accent text-white text-xs font-bold tracking-wide rounded-[2px] transition-colors whitespace-nowrap"
              >
                Book Custom Loom &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial 2-Column Atelier Dossier (Vertical Tab Rail + Reading Panel) */}
      <section className="max-w-site mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-white border border-cardBorder shadow-sm grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Left Vertical Tab Rail */}
          <div className="bg-cardBg border-b lg:border-b-0 lg:border-r border-cardBorder p-3 sm:p-4 flex lg:flex-col gap-1.5 overflow-x-auto">
            {[
              { id: 'desc' as const, label: 'Craft & Description', icon: <FileText size={15} /> },
              { id: 'care' as const, label: 'Care & Maintenance', icon: <ShieldCheck size={15} /> },
              { id: 'shipping' as const, label: 'Shipping & Delivery', icon: <Truck size={15} /> },
              { id: 'additional' as const, label: 'Origin & Details', icon: <Info size={15} /> },
              {
                id: 'reviews' as const,
                label: `Reviews (${Math.max(product.reviewCount, reviews.length)})`,
                icon: <Star size={15} />,
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-3 text-left text-xs sm:text-[13px] whitespace-nowrap transition-all rounded-r ${
                    active
                      ? 'bg-white text-accent font-bold border-b-2 lg:border-b-0 lg:border-l-[3px] border-accent shadow-sm'
                      : 'text-brandText hover:bg-white/60 hover:text-accent border-b-2 lg:border-b-0 lg:border-l-[3px] border-transparent'
                  }`}
                >
                  <span className={active ? 'text-accent' : 'text-brandMuted'}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Editorial Panel */}
          <div className="p-4 sm:p-6 md:p-8 text-sm text-brandMuted min-w-0">
            {activeTab === 'desc' && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold block mb-1">
                  Atelier Story &amp; Specifications
                </span>
                <h3 className="font-serif text-2xl font-bold text-brandText mb-3">
                  About This Weave
                </h3>
                {product.description.map((p, idx) => (
                  <p key={idx} className="mb-3 leading-relaxed">
                    {p}
                  </p>
                ))}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-pageBg border border-cardBorder p-4 text-xs">
                  <div>
                    <span className="text-brandMuted block">Material</span>
                    <strong className="text-brandText">{product.material || '100% Natural Wool'}</strong>
                  </div>
                  <div>
                    <span className="text-brandMuted block">Weave Construction</span>
                    <strong className="text-brandText">{product.weave || 'Hand-Knotted'}</strong>
                  </div>
                  <div>
                    <span className="text-brandMuted block">Recommended Space</span>
                    <strong className="text-brandText">{product.room || 'Living Room'}</strong>
                  </div>
                  <div>
                    <span className="text-brandMuted block">Available Sizes</span>
                    <strong className="text-brandText">
                      {sizeOptions.map((s) => s.label).join(', ')} + Custom
                    </strong>
                  </div>
                </div>
                {product.tags && product.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {product.tags.map((tg) => (
                      <span
                        key={tg}
                        className="px-2.5 py-0.5 bg-pageBg border border-cardBorder text-xs text-brandText"
                      >
                        {tg}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'care' && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold block mb-1">
                  Fiber Longevity Guide
                </span>
                <h3 className="font-serif text-2xl font-bold text-brandText mb-3">
                  Carpet Care &amp; Maintenance
                </h3>
                <p className="leading-relaxed mb-4">
                  {product.careInstructions ||
                    'Cleaning: Do not wash. Gently vacuum once or twice weekly using a brush attachment (avoid abrasive rotary beater bars). Stain Removal: Blot spills immediately with a clean dry microfiber cloth and lukewarm water.'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-pageBg border border-cardBorder p-3">
                    <strong className="block text-brandText mb-1">Weekly Vacuuming</strong>
                    <span>Use suction-only or soft brush head without beater bars.</span>
                  </div>
                  <div className="bg-pageBg border border-cardBorder p-3">
                    <strong className="block text-brandText mb-1">Immediate Spills</strong>
                    <span>Blot gently with a dry microfiber cloth—never rub harshly.</span>
                  </div>
                  <div className="bg-pageBg border border-cardBorder p-3">
                    <strong className="block text-brandText mb-1">Rotate Seasonally</strong>
                    <span>Rotate 180° every 6 months for even sunlight &amp; foot-traffic wear.</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold block mb-1">
                  Insured Dispatch
                </span>
                <h3 className="font-serif text-2xl font-bold text-brandText mb-3">
                  Shipping &amp; Delivery
                </h3>
                <p className="leading-relaxed mb-4">
                  {product.shippingDetails ||
                    'Ready-to-ship carpets are dispatched within 24–48 hours in protective moisture-proof wrapping and delivered insured across India in 4–6 business days. Bespoke made-to-order sizes take 4–8 weeks.'}
                </p>
                <div className="bg-pageBg border border-cardBorder p-4 text-xs flex flex-wrap gap-6">
                  <div>
                    <span className="text-brandMuted block">Packaging</span>
                    <strong className="text-brandText">Dual-Layer Moisture-Sealed Roll</strong>
                  </div>
                  <div>
                    <span className="text-brandMuted block">Home Trial</span>
                    <strong className="text-brandText">30-Day Risk-Free Exchange</strong>
                  </div>
                  <div>
                    <span className="text-brandMuted block">Custom Loom Lead Time</span>
                    <strong className="text-brandText">4–8 Weeks From Bhadohi</strong>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'additional' && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold block mb-1">
                  Provenance &amp; Craftsmanship
                </span>
                <h3 className="font-serif text-2xl font-bold text-brandText mb-3">
                  Origin &amp; Additional Info
                </h3>
                <p className="leading-relaxed mb-4">
                  {product.additionalInfo ||
                    `Artisan-crafted in Bhadohi, Uttar Pradesh, India • Country of Origin: India • Net Quantity: 1 N • Support: ${supportEmail}`}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-pageBg border border-cardBorder p-4 text-xs">
                  <div>
                    <span className="text-brandMuted block">Atelier / Vendor</span>
                    <strong className="text-brandText">{product.vendor}</strong>
                  </div>
                  <div>
                    <span className="text-brandMuted block">Country of Origin</span>
                    <strong className="text-brandText">Bhadohi, Uttar Pradesh, India</strong>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-8 items-start">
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
                      {rev.adminReply && (
                        <div className="mt-2 ml-2 pl-3 border-l-2 border-accent bg-pageBg/70 p-2 text-xs text-brandText">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-accent">
                            Bhadohi Looms Response
                          </span>
                          <p className="mt-0.5">{rev.adminReply}</p>
                        </div>
                      )}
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
                      if (data.status !== 'pending') {
                        setReviews((prev) => [data.review, ...prev]);
                      }
                      setRevName('');
                      setRevHeadline('');
                      setRevComment('');
                      setRevMsg(
                        data.status === 'pending'
                          ? 'Thank you! Your review has been submitted for moderation.'
                          : 'Thank you! Your review has been published.'
                      );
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
      {zoomOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/85 z-[100] flex items-center justify-center p-6"
            onClick={() => setZoomOpen(false)}
          >
            <button
              type="button"
              aria-label="Close zoom preview"
              className="absolute top-4 right-4 sm:top-5 sm:right-6 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              onClick={() => setZoomOpen(false)}
            >
              <X size={22} />
            </button>
            <img
              src={activeImage}
              alt={product.title}
              className="max-h-[90vh] max-w-[90vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>,
          document.body
        )}

      {/* Custom Size Modal / Calculator */}
      {customModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
            onClick={() => setCustomModalOpen(false)}
          >
            <div
              className="bg-white max-w-lg w-full p-4 sm:p-7 relative shadow-2xl border border-cardBorder my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="absolute top-2.5 right-2.5 p-2 rounded text-brandMuted hover:text-brandText hover:bg-pageBg"
                onClick={() => setCustomModalOpen(false)}
                aria-label="Close Custom Size Calculator"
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

                  <div className="bg-pageBg border border-cardBorder p-3 flex flex-wrap justify-between items-center gap-2 text-sm">
                    <span>
                      Area: <strong>{customW * customL} sq ft</strong>
                    </span>
                    <span>
                      Estimated Price:{' '}
                      <strong className="text-accent">{formatPrice(estimatedCustomPrice)}</strong>
                    </span>
                  </div>

                  {customerLoaded && !customer ? (
                    <EnquiryAuthGate
                      compact
                      redirectPath={`/products/${product.slug}`}
                      title="Sign In or Create an Account to Submit"
                      description="Sign in or sign up before sending a custom size request so we can save your email & phone and update your quote status in your account."
                    />
                  ) : (
                    <>
                      <input
                        type="text"
                        required
                        placeholder="Your Name *"
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        className="p-2.5 border border-frameBorder text-sm"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="email"
                          required
                          placeholder="Email Address *"
                          value={custEmail}
                          onChange={(e) => setCustEmail(e.target.value)}
                          className="p-2.5 border border-frameBorder text-sm"
                        />
                        <input
                          type="tel"
                          required
                          placeholder="Phone / WhatsApp *"
                          value={custPhone}
                          onChange={(e) => setCustPhone(e.target.value)}
                          className="p-2.5 border border-frameBorder text-sm"
                        />
                      </div>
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
                    </>
                  )}
                </form>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Sticky Add-to-Cart Bar */}
      {showSticky && (
        <div
          data-sticky-atc="true"
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-frameBorder shadow-2xl py-2.5 z-30"
        >
          <div className="max-w-site mx-auto px-3 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-4">
            <div className="hidden md:flex items-center gap-3 min-w-0">
              <img
                src={optimizeCloudinaryUrl(product.image, 160)}
                alt={product.title}
                loading="lazy"
                className="w-11 h-12 object-cover shrink-0"
              />
              <div className="min-w-0">
                <strong className="block text-sm truncate">{product.title}</strong>
                <span className="text-[13px] text-accent font-bold">
                  {formatPrice(currentPrice)} &bull; {selectedSize.label}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto justify-between">
              <div className="md:hidden shrink-0 leading-tight pr-1">
                <span className="block text-xs font-bold text-accent whitespace-nowrap">
                  {formatPrice(currentPrice)}
                </span>
                <span className="block text-[10px] text-brandMuted whitespace-nowrap">
                  {selectedSize.label}
                </span>
              </div>
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                aria-label="Select Color"
                className="h-[36px] min-w-0 flex-1 md:flex-initial px-2 border border-frameBorder text-xs bg-white"
              >
                {product.colors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn-dark py-2 px-3.5 sm:px-5 text-xs shrink-0 whitespace-nowrap"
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
