'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Heart,
  Lock,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import {
  ASSETS,
  DEFAULT_CURRENCIES,
  PRODUCTS,
  ProductItem,
  buildDefaultSizes,
} from '@/data/catalog';

const PAYMENT_MARKS = [
  {
    name: 'Visa',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/cards/visa.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'Mastercard',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/cards/mastercard.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'UPI',
    src: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/upi/default.svg',
    imgClass: 'h-4 w-auto object-contain',
  },
  {
    name: 'RuPay',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/cards/rupay.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'Google Pay',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/wallets/google-pay.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'Apple Pay',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/wallets/apple-pay.svg',
    imgClass: 'w-full h-full object-cover',
  },
];

interface OrderReceipt {
  orderId: string;
  total: number;
  discountAmount: number;
  codFee: number;
  currency: string;
  email: string;
  paymentMethod: string;
  shippingAddress: string;
  itemCount: number;
}

export default function CartPage() {
  const {
    cart,
    customer,
    wishlist,
    toggleWishlist,
    addToCart,
    updateQty,
    toggleRugPad,
    removeFromCart,
    clearCart,
    orderNote,
    setOrderNote,
    cartCount,
    cartSubtotal,
    currencies,
    currency,
    commerceConfig,
    rugPadPriceUsd,
    formatPrice,
    t,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'address' | 'payment'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi' | 'card'>('upi');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [appliedDiscountBase, setAppliedDiscountBase] = useState<number>(0);
  const [availableCoupons, setAvailableCoupons] = useState<
    { code: string; type: 'percent' | 'flat_inr'; value: number; description?: string }[]
  >([]);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<ProductItem[]>(PRODUCTS);

  useEffect(() => {
    if (wishlist.length === 0) return;
    fetch(`/api/products?ids=${encodeURIComponent(wishlist.join(','))}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.products) && d.products.length > 0) {
          setCatalogProducts(d.products);
        }
      })
      .catch(() => {});
  }, [wishlist]);

  useEffect(() => {
    fetch('/api/coupons?active=1')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.coupons)) setAvailableCoupons(d.coupons);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (paymentMethod === 'upi' && !commerceConfig.upiEnabled) {
      setPaymentMethod(commerceConfig.cardEnabled ? 'card' : 'cod');
    } else if (paymentMethod === 'card' && !commerceConfig.cardEnabled) {
      setPaymentMethod(commerceConfig.upiEnabled ? 'upi' : 'cod');
    } else if (paymentMethod === 'cod' && !commerceConfig.codEnabled) {
      setPaymentMethod(commerceConfig.upiEnabled ? 'upi' : 'card');
    }
  }, [paymentMethod, commerceConfig.upiEnabled, commerceConfig.cardEnabled, commerceConfig.codEnabled]);

  const activeCurrencyObj = useMemo(
    () => currencies.find((c) => c.code === currency) || currencies[0] || DEFAULT_CURRENCIES[0],
    [currencies, currency]
  );

  // Saved wishlist products not currently in bag
  const wishlistSuggestions = useMemo(() => {
    if (wishlist.length === 0) return [];
    const inBagIds = new Set(cart.map((c) => c.product.id));
    return catalogProducts
      .filter((p) => wishlist.includes(p.id) && !inBagIds.has(p.id))
      .slice(0, 3);
  }, [catalogProducts, wishlist, cart]);

  const inrRate = useMemo(
    () => currencies.find((c) => c.code === 'INR')?.rateFromUsd || 84,
    [currencies]
  );

  // Compute estimate aligned with /api/orders server calculation
  const estimatedDiscountBase = appliedPromo ? Math.min(cartSubtotal, appliedDiscountBase) : 0;
  const subtotalAfterDiscountBase = Math.max(0, cartSubtotal - estimatedDiscountBase);
  const subtotalAfterDiscountInr = subtotalAfterDiscountBase * inrRate;
  const shippingFeeBase =
    commerceConfig.shippingFeeInr > 0 &&
    (commerceConfig.freeShippingThresholdInr <= 0 ||
      subtotalAfterDiscountInr < commerceConfig.freeShippingThresholdInr)
      ? commerceConfig.shippingFeeInr / inrRate
      : 0;
  const codFeeBase =
    paymentMethod === 'cod' && step === 'payment' && commerceConfig.codFeeInr > 0
      ? commerceConfig.codFeeInr / inrRate
      : 0;
  const gstTaxBase =
    commerceConfig.gstRatePercent > 0
      ? (subtotalAfterDiscountBase * commerceConfig.gstRatePercent) / 100
      : 0;
  const estimatedFinalBase = Math.max(
    0,
    subtotalAfterDiscountBase + shippingFeeBase + codFeeBase + gstTaxBase
  );

  useEffect(() => {
    if (!customer) return;
    if (!customerName) setCustomerName(customer.name || '');
    if (!customerEmail) setCustomerEmail(customer.email || '');
    if (!customerPhone) setCustomerPhone(customer.phone || '');
    if (!shippingAddress && customer.addresses?.length > 0) {
      const def = customer.addresses.find((a) => a.isDefault) || customer.addresses[0];
      setShippingAddress(
        `${def.line1}, ${def.city} ${def.state} ${def.postalCode}, ${def.country}`
      );
    }
  }, [customer, customerName, customerEmail, customerPhone, shippingAddress]);

  const goToStep = (next: 'bag' | 'address' | 'payment') => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const applyCoupon = async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    setPromoCode(code);
    if (!code) {
      setAppliedPromo('');
      setAppliedDiscountBase(0);
      setPromoMsg(null);
      return;
    }
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotalBaseUsd: cartSubtotal }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedPromo(data.code);
        setAppliedDiscountBase(Number(data.discountBaseUsd) || 0);
        setPromoMsg(`Code ${data.code} applied to your bag.`);
      } else {
        setAppliedPromo('');
        setAppliedDiscountBase(0);
        setPromoMsg(data.error || 'Invalid coupon code.');
      }
    } catch {
      setAppliedPromo('');
      setAppliedDiscountBase(0);
      setPromoMsg('Could not verify coupon right now.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setCheckoutError(null);
    const snapshotCount = cartCount;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          paymentMethod,
          promoCode: appliedPromo || promoCode,
          orderNote,
          currency,
          items: cart.map((line) => ({
            productId: line.product.id,
            color: line.color,
            size: line.size,
            quantity: line.quantity,
            includeRugPad: Boolean(line.includeRugPad),
            isSwatch: Boolean(line.isSwatch),
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReceipt({
          orderId: data.orderId,
          total: data.total,
          discountAmount: data.discountAmount || 0,
          codFee: data.codFee || 0,
          currency,
          email: customerEmail,
          paymentMethod,
          shippingAddress,
          itemCount: snapshotCount,
        });
        clearCart();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setCheckoutError(data.error || 'Failed to place order. Please try again.');
      }
    } catch {
      setCheckoutError('Network error while placing order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyOrderId = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.orderId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const canAdvanceAddress =
    customerName.trim().length > 0 &&
    customerPhone.trim().length > 0 &&
    shippingAddress.trim().length > 0;

  return (
    <div className="pb-16">
      <div className="bg-geometric-pattern py-7 md:py-9 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-accent font-bold mb-1.5">
            Bhadohi Looms • Insured Express Checkout
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-brandText">
            {receipt ? t('orderConfirmed') : t('shoppingBagTitle')}
          </h1>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-4 sm:px-6 pt-7 md:pt-9">
        {receipt ? (
          /* STEP 4: ORDER CONFIRMED RECEIPT */
          <div className="max-w-2xl mx-auto bg-white border border-cardBorder rounded-[4px] overflow-hidden shadow-sm">
            <div className="bg-headerBg text-white p-6 sm:p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-gold text-headerBg flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 size={26} />
              </div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-gold font-bold">
                Thank You for Collecting Bhadohi Craft
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                Your Order Is Confirmed
              </h2>
              <p className="text-xs sm:text-sm text-[#E9DCC5] mt-1.5">
                Registered under {receipt.email} · {receipt.itemCount} piece(s)
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="bg-pageBg border border-cardBorder rounded-[3px] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-brandMuted block">
                    Order Reference ID
                  </span>
                  <code className="text-sm sm:text-base font-mono font-bold text-brandText">
                    {receipt.orderId}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  className="btn-outline bg-white text-xs px-3.5 py-2"
                >
                  {copiedId ? <Check size={13} /> : <Copy size={13} />}
                  {copiedId ? 'Copied' : 'Copy ID'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-pageBg/60 border border-cardBorder rounded-[3px] p-3.5 space-y-1">
                  <span className="text-[11px] uppercase font-bold text-brandMuted inline-flex items-center gap-1">
                    <MapPin size={12} className="text-accent" /> Delivery Destination
                  </span>
                  <p className="text-brandText leading-relaxed">{receipt.shippingAddress}</p>
                </div>

                <div className="bg-pageBg/60 border border-cardBorder rounded-[3px] p-3.5 space-y-1">
                  <span className="text-[11px] uppercase font-bold text-brandMuted inline-flex items-center gap-1">
                    <Package size={12} className="text-accent" /> Payment &amp; Total
                  </span>
                  <p className="font-bold text-base text-brandText">
                    {receipt.currency} {receipt.total.toLocaleString()}
                  </p>
                  <p className="text-brandMuted uppercase text-[11px]">
                    Method: {receipt.paymentMethod}
                    {receipt.discountAmount > 0
                      ? ` · Saved ${receipt.currency} ${receipt.discountAmount.toLocaleString()}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 justify-center pt-2">
                <Link
                  href={`/track-order?orderId=${encodeURIComponent(
                    receipt.orderId
                  )}&email=${encodeURIComponent(receipt.email)}`}
                  className="btn-primary text-xs px-5 py-3"
                >
                  <Truck size={14} /> Track This Order <ArrowRight size={13} />
                </Link>
                <Link href="/account" className="btn-dark text-xs px-5 py-3">
                  View in My Account
                </Link>
                <Link href="/collections/all" className="btn-outline text-xs px-5 py-3">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="max-w-lg mx-auto bg-white border border-cardBorder rounded-[4px] p-5 sm:p-10 text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-full bg-cardBg border border-cardBorder flex items-center justify-center text-accent">
              <ShoppingBag size={24} />
            </div>
            <h2 className="text-2xl font-bold text-brandText">Your Shopping Bag Is Empty</h2>
            <p className="text-xs sm:text-sm text-brandMuted">
              Explore our curated hand-knotted carpets or check your saved wishlist pieces.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link href="/collections/all" className="btn-primary text-xs px-6 py-2.5">
                Browse Carpets
              </Link>
              <Link href="/pages/wishlist" className="btn-outline text-xs px-5 py-2.5">
                View Wishlist
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stepper */}
            <div className="grid grid-cols-3 gap-2 max-w-2xl mx-auto text-center text-[11px] sm:text-xs font-bold">
              {[
                { key: 'bag' as const, label: t('stepBag') },
                { key: 'address' as const, label: t('stepAddress') },
                { key: 'payment' as const, label: t('stepPayment') },
              ].map((s) => {
                const disabled =
                  (s.key === 'address' && !customer) ||
                  (s.key === 'payment' && (!customer || !canAdvanceAddress));
                return (
                  <button
                    key={s.key}
                    type="button"
                    disabled={disabled}
                    onClick={() => goToStep(s.key)}
                    className={`py-2.5 px-2 border rounded-[3px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      step === s.key
                        ? 'bg-headerBg text-white border-headerBg shadow-sm'
                        : 'bg-white text-brandMuted border-cardBorder hover:border-frameBorder'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-7 items-start">
              {/* LEFT WORKSPACE */}
              <div className="space-y-5">
                {step === 'bag' && (
                  <>
                    {/* Bag Items Card */}
                    <div className="bg-white border border-cardBorder rounded-[4px] overflow-hidden shadow-sm">
                      {/* Bag Header Strip */}
                      <div className="bg-pageBg px-4 sm:px-5 py-3 border-b border-cardBorder flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-brandText">
                          Your Selected Pieces ({cartCount})
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                            <Truck size={13} />{' '}
                            {shippingFeeBase === 0
                              ? 'Free Insured Delivery Unlocked'
                              : commerceConfig.freeShippingThresholdInr > 0
                              ? `Free shipping above ₹${commerceConfig.freeShippingThresholdInr.toLocaleString('en-IN')}`
                              : commerceConfig.deliveryWindowText}
                          </span>
                          <Link
                            href="/collections/all"
                            className="text-accent font-semibold hover:underline hidden sm:inline"
                          >
                            Continue Shopping &rarr;
                          </Link>
                        </div>
                      </div>

                      {cart.map((line) => {
                        const unitWithPad =
                          line.unitPrice + (line.includeRugPad ? rugPadPriceUsd : 0);
                        const isSaved = wishlist.includes(line.product.id);
                        return (
                          <div
                            key={`${line.product.id}-${line.color}-${line.size}-${Boolean(line.isSwatch)}`}
                            className="p-4 sm:p-5 border-b last:border-b-0 border-[#f0ece6] flex flex-col sm:flex-row sm:items-start gap-4"
                          >
                            <Link
                              href={`/products/${line.product.slug}`}
                              className="w-20 h-24 sm:w-24 sm:h-28 rounded-[3px] border border-cardBorder overflow-hidden shrink-0 bg-pageBg block"
                            >
                              <img
                                src={line.product.image}
                                alt={line.product.title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                                }}
                              />
                            </Link>

                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <span className="text-[10px] uppercase tracking-wider font-bold text-brandMuted block">
                                    {line.product.category}
                                  </span>
                                  <Link
                                    href={`/products/${line.product.slug}`}
                                    className="font-bold text-base sm:text-[17px] hover:text-accent text-brandText leading-snug block"
                                  >
                                    {line.product.title}{' '}
                                    {line.isSwatch ? '(Texture Swatch)' : ''}
                                  </Link>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="font-bold text-base text-accent block">
                                    {formatPrice(unitWithPad * line.quantity)}
                                  </span>
                                  {line.quantity > 1 && (
                                    <span className="text-[11px] text-brandMuted">
                                      {formatPrice(unitWithPad)} each
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 text-xs">
                                <span className="px-2 py-0.5 bg-pageBg border border-cardBorder rounded-[2px] text-brandText">
                                  Size: <strong>{line.size}</strong>
                                </span>
                                <span className="px-2 py-0.5 bg-pageBg border border-cardBorder rounded-[2px] text-brandText">
                                  Color: <strong>{line.color}</strong>
                                </span>
                              </div>

                              {!line.isSwatch && (
                                <label className="flex items-start sm:items-center gap-2 text-xs bg-pageBg/80 border border-cardBorder rounded-[3px] px-3 py-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(line.includeRugPad)}
                                    onChange={() =>
                                      toggleRugPad(line.product.id, line.color, line.size)
                                    }
                                    className="mt-0.5 sm:mt-0 accent-[#800D18]"
                                  />
                                  <span>
                                    <strong className="text-brandText">
                                      Add Non-Slip Cushioned Rug Pad (+{formatPrice(rugPadPriceUsd)})
                                    </strong>
                                    <span className="block sm:inline sm:ml-1.5 text-[11px] text-brandMuted">
                                      — Prevents corner curl &amp; protects hardwood floors
                                    </span>
                                  </span>
                                </label>
                              )}

                              <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
                                <div className="inline-flex items-center border border-frameBorder rounded-[3px] h-[32px]">
                                  <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    className="w-8 h-full font-bold hover:bg-pageBg"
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
                                  <span className="min-w-[32px] text-center text-xs font-semibold">
                                    {String(line.quantity).padStart(2, '0')}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    className="w-8 h-full font-bold hover:bg-pageBg"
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

                                <div className="flex items-center gap-3 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!isSaved) toggleWishlist(line.product.id);
                                      removeFromCart(
                                        line.product.id,
                                        line.color,
                                        line.size,
                                        line.isSwatch
                                      );
                                    }}
                                    className="inline-flex items-center gap-1 text-brandMuted hover:text-accent font-medium"
                                  >
                                    <Heart size={13} /> Save for Later
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeFromCart(
                                        line.product.id,
                                        line.color,
                                        line.size,
                                        line.isSwatch
                                      )
                                    }
                                    className="inline-flex items-center gap-1 text-brandMuted hover:text-red-700 font-medium"
                                  >
                                    <Trash2 size={13} /> Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Saved Wishlist Quick Add (if items in wishlist) */}
                    {wishlistSuggestions.length > 0 && (
                      <div className="bg-white border border-cardBorder rounded-[4px] p-4 sm:p-5 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between border-b border-cardBorder pb-2.5">
                          <h3 className="text-sm font-bold text-brandText flex items-center gap-2">
                            <Heart size={14} className="text-accent" /> From Your Saved Wishlist
                          </h3>
                          <Link
                            href="/pages/wishlist"
                            className="text-xs font-semibold text-accent hover:underline"
                          >
                            View All ({wishlist.length})
                          </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {wishlistSuggestions.map((wp) => {
                            const variants =
                              wp.sizes && wp.sizes.length > 0
                                ? wp.sizes
                                : buildDefaultSizes(wp.price, wp.compareAtPrice);
                            const baseVar = variants[0];
                            return (
                              <div
                                key={wp.id}
                                className="flex items-center gap-3 p-2.5 bg-pageBg border border-cardBorder rounded-[3px] text-xs"
                              >
                                <img
                                  src={wp.image}
                                  alt={wp.title}
                                  className="w-12 h-14 object-cover rounded-[2px] border border-cardBorder shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <Link
                                    href={`/products/${wp.slug}`}
                                    className="font-bold text-brandText hover:text-accent truncate block"
                                  >
                                    {wp.title}
                                  </Link>
                                  <span className="text-[11px] text-brandMuted block">
                                    {baseVar.label} · {formatPrice(baseVar.price)}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    addToCart(
                                      wp,
                                      wp.colors[0] || 'Brown',
                                      1,
                                      baseVar.label,
                                      baseVar.price
                                    )
                                  }
                                  className="btn-outline bg-white px-2.5 py-1.5 text-[11px] shrink-0"
                                >
                                  <Plus size={12} /> Add
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Bhadohi Order Guarantees */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="bg-cardBg border border-cardBorder rounded-[4px] p-4 flex items-start gap-2.5">
                        <Truck size={16} className="text-accent shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-brandText block">Express Delivery</strong>
                          <span className="text-[11px] text-brandMuted">
                            {commerceConfig.deliveryWindowText}
                          </span>
                        </div>
                      </div>
                      <div className="bg-cardBg border border-cardBorder rounded-[4px] p-4 flex items-start gap-2.5">
                        <RotateCcw size={16} className="text-accent shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-brandText block">30-Day Home Trial</strong>
                          <span className="text-[11px] text-brandMuted">
                            Free return pickup on standard sizes
                          </span>
                        </div>
                      </div>
                      <div className="bg-cardBg border border-cardBorder rounded-[4px] p-4 flex items-start gap-2.5">
                        <Award size={16} className="text-accent shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-brandText block">Artisan Loomed</strong>
                          <span className="text-[11px] text-brandMuted">
                            100% pure wool &amp; silk verified craft
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {step === 'address' && customer && (
                  <div className="bg-white border border-cardBorder rounded-[4px] p-4 sm:p-6 flex flex-col gap-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cardBorder pb-3">
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold text-brandText">2. Shipping Address</h2>
                        <p className="text-xs text-brandMuted">
                          Confirm recipient phone &amp; roll-safe doorstep delivery address.
                        </p>
                      </div>
                      <Link
                        href="/account"
                        className="text-xs text-accent font-semibold hover:underline shrink-0"
                      >
                        Manage Saved
                      </Link>
                    </div>

                    {customer.addresses?.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-brandMuted">
                          Saved Addresses
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {customer.addresses.map((addr, idx) => {
                            const formatted = `${addr.line1}, ${addr.city} ${addr.state} ${addr.postalCode}, ${addr.country}`;
                            const selected = shippingAddress === formatted;
                            return (
                              <label
                                key={idx}
                                className={`flex items-start gap-2.5 p-3 border rounded-[3px] text-xs cursor-pointer transition-colors ${
                                  selected
                                    ? 'border-accent bg-pageBg ring-1 ring-accent/20'
                                    : 'border-frameBorder hover:border-brandText'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="savedAddr"
                                  checked={selected}
                                  onChange={() => setShippingAddress(formatted)}
                                  className="mt-0.5 accent-[#800D18]"
                                />
                                <div>
                                  <strong className="text-brandText">
                                    {addr.label}{' '}
                                    {addr.isDefault && (
                                      <span className="text-[10px] text-accent font-bold">
                                        (Default)
                                      </span>
                                    )}
                                  </strong>
                                  <p className="text-brandMuted mt-0.5 leading-snug">{formatted}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                          Recipient Name
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="Phone Number"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                        Full Delivery Address
                      </label>
                      <textarea
                        rows={2}
                        required
                        placeholder="House / Apartment No., Street, Landmark, City, PIN"
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                        Delivery / Gift / Loom Note (Optional)
                      </label>
                      <textarea
                        rows={2}
                        maxLength={500}
                        placeholder="Gate code, preferred delivery window, or special handling instructions..."
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                      />
                    </div>

                    <div className="flex flex-wrap justify-between gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => goToStep('bag')}
                        className="btn-outline text-xs px-4 py-2.5"
                      >
                        &larr; Back to Bag
                      </button>
                      <button
                        type="button"
                        disabled={!canAdvanceAddress}
                        onClick={() => goToStep('payment')}
                        className="btn-primary text-xs px-4 sm:px-5 py-2.5"
                      >
                        Continue to Payment &rarr;
                      </button>
                    </div>
                  </div>
                )}

                {step === 'payment' && customer && (
                  <form
                    onSubmit={handlePlaceOrder}
                    className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 flex flex-col gap-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 border-b border-cardBorder pb-3">
                      <div>
                        <h2 className="text-lg font-bold text-brandText">
                          3. Payment &amp; Final Review
                        </h2>
                        <p className="text-xs text-brandMuted">
                          Delivering to: {shippingAddress}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {PAYMENT_MARKS.slice(0, 4).map((pm) => (
                          <span
                            key={pm.name}
                            className="h-6 w-9 bg-white border border-cardBorder rounded-[2px] flex items-center justify-center overflow-hidden p-0.5"
                          >
                            <img src={pm.src} alt={pm.name} className={pm.imgClass} />
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 text-xs">
                      {[
                        ...(commerceConfig.upiEnabled
                          ? [
                              {
                                id: 'upi' as const,
                                label: 'UPI / Instant Bank Transfer',
                                sub: 'No extra handling fee · Google Pay, PhonePe, Paytm, BHIM',
                              },
                            ]
                          : []),
                        ...(commerceConfig.cardEnabled
                          ? [
                              {
                                id: 'card' as const,
                                label: 'Credit / Debit Card',
                                sub: 'Visa, Mastercard, RuPay & Amex · 256-bit encrypted',
                              },
                            ]
                          : []),
                        ...(commerceConfig.codEnabled
                          ? [
                              {
                                id: 'cod' as const,
                                label: 'Cash on Delivery (COD)',
                                sub:
                                  commerceConfig.codFeeInr > 0
                                    ? `Carrier COD handling fee applies (+${formatPrice(commerceConfig.codFeeInr / inrRate)})`
                                    : 'Zero extra COD handling fee',
                              },
                            ]
                          : []),
                      ].map((pm) => (
                        <label
                          key={pm.id}
                          className={`flex items-start gap-3 p-3.5 border rounded-[3px] cursor-pointer transition-colors ${
                            paymentMethod === pm.id
                              ? 'border-accent bg-pageBg ring-1 ring-accent/20'
                              : 'border-frameBorder hover:border-brandText'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === pm.id}
                            onChange={() => setPaymentMethod(pm.id)}
                            className="mt-0.5 accent-[#800D18]"
                          />
                          <div>
                            <strong className="text-sm text-brandText block">{pm.label}</strong>
                            <span className="text-[11px] text-brandMuted">{pm.sub}</span>
                          </div>
                        </label>
                      ))}
                    </div>

                    <p className="text-[11px] text-brandMuted leading-relaxed">
                      By placing an order, you agree to our{' '}
                      <Link href="/pages/shipping" className="text-accent underline">
                        Shipping Policy
                      </Link>
                      ,{' '}
                      <Link href="/pages/returns" className="text-accent underline">
                        30-Day Returns
                      </Link>
                      ,{' '}
                      <Link href="/pages/privacy" className="text-accent underline">
                        Privacy Policy
                      </Link>
                      , and{' '}
                      <Link href="/pages/terms" className="text-accent underline">
                        Terms &amp; Conditions
                      </Link>
                      .
                    </p>

                    {checkoutError && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-[3px]">
                        {checkoutError}
                      </p>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row justify-between gap-2.5 sm:gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => goToStep('address')}
                        className="btn-outline text-xs px-4 py-3 text-center"
                      >
                        &larr; Back to Address
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-dark flex-1 text-xs px-4 py-3"
                      >
                        {submitting
                          ? 'Confirming Order...'
                          : `Place Order (${formatPrice(estimatedFinalBase)})`}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* PERSISTENT RIGHT SUMMARY SIDEBAR */}
              <aside className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 flex flex-col gap-3.5 shadow-sm lg:sticky lg:top-24">
                <div className="flex items-center justify-between border-b border-cardBorder pb-2.5">
                  <h3 className="text-lg font-bold text-brandText">Order Summary</h3>
                  <span className="text-xs font-semibold text-brandMuted">
                    {cartCount} item(s) · {activeCurrencyObj.code}
                  </span>
                </div>

                {step !== 'bag' && (
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1 border-b border-cardBorder pb-3">
                    {cart.map((line, i) => (
                      <div key={i} className="flex justify-between gap-2 text-xs">
                        <span className="text-brandMuted truncate">
                          {line.quantity}× {line.product.title} ({line.size})
                        </span>
                        <strong className="text-brandText shrink-0">
                          {formatPrice(
                            (line.unitPrice + (line.includeRugPad ? rugPadPriceUsd : 0)) *
                              line.quantity
                          )}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter promo code..."
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border border-frameBorder text-xs uppercase placeholder:normal-case rounded-[3px]"
                    />
                    <button
                      type="button"
                      onClick={() => applyCoupon(promoCode)}
                      className="btn-dark py-2 px-4 text-xs"
                    >
                      Apply
                    </button>
                  </div>

                  {/* 1-Click Offer Chips */}
                  {availableCoupons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-brandMuted inline-flex items-center gap-1">
                        <Tag size={11} className="text-accent" /> Offers:
                      </span>
                      {availableCoupons.slice(0, 4).map((offer) => (
                        <button
                          key={offer.code}
                          type="button"
                          onClick={() => applyCoupon(offer.code)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-[2px] border transition-colors ${
                            appliedPromo === offer.code
                              ? 'bg-accent text-white border-accent'
                              : 'bg-pageBg text-brandText border-cardBorder hover:border-accent'
                          }`}
                        >
                          {offer.code} ·{' '}
                          {offer.type === 'percent' ? `${offer.value}% Off` : `₹${offer.value} Off`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {promoMsg && (
                  <p
                    className={`text-xs ${
                      appliedPromo ? 'text-emerald-700 font-semibold' : 'text-red-700'
                    }`}
                  >
                    {promoMsg}
                  </p>
                )}

                <div className="space-y-1.5 text-sm pt-1">
                  <div className="flex justify-between text-brandMuted">
                    <span>Bag Subtotal</span>
                    <span className="text-brandText font-semibold">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-brandMuted">
                    <span>Insured Express Shipping</span>
                    {shippingFeeBase > 0 ? (
                      <span className="text-brandText font-semibold">
                        +{formatPrice(shippingFeeBase)}
                      </span>
                    ) : (
                      <strong className="text-emerald-800">Free</strong>
                    )}
                  </div>
                  {estimatedDiscountBase > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount ({appliedPromo})</span>
                      <strong>-{formatPrice(estimatedDiscountBase)}</strong>
                    </div>
                  )}
                  {gstTaxBase > 0 && (
                    <div className="flex justify-between text-brandMuted">
                      <span>Estimated GST ({commerceConfig.gstRatePercent}%)</span>
                      <span className="text-brandText font-semibold">
                        +{formatPrice(gstTaxBase)}
                      </span>
                    </div>
                  )}
                  {codFeeBase > 0 && (
                    <div className="flex justify-between text-brandMuted">
                      <span>COD Handling Fee</span>
                      <span className="text-brandText font-semibold">
                        +{formatPrice(codFeeBase)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-3 border-t border-cardBorder text-base font-bold text-brandText">
                  <span>{t('estimatedTotal')}</span>
                  <span className="text-accent">{formatPrice(estimatedFinalBase)}</span>
                </div>

                {step === 'bag' &&
                  (!customer ? (
                    <div className="mt-1 pt-3 border-t border-cardBorder flex flex-col gap-2 text-center">
                      <p className="text-xs text-brandMuted flex items-center justify-center gap-1.5">
                        <Lock size={13} className="text-accent" /> Sign in or create an account to
                        checkout
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <Link href="/login?redirect=/cart" className="btn-primary py-2.5 text-xs">
                          Sign In
                        </Link>
                        <Link href="/signup?redirect=/cart" className="btn-outline py-2.5 text-xs">
                          Create Account
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToStep('address')}
                      className="btn-primary w-full mt-1 text-xs py-3"
                    >
                      Proceed to Shipping Address &rarr;
                    </button>
                  ))}

                <div className="pt-2 border-t border-cardBorder space-y-2.5">
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-brandMuted">
                    <ShieldCheck size={14} className="text-accent" />
                    <span>30-Day Home Trial · Insured Packaging</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    {PAYMENT_MARKS.map((pm) => (
                      <span
                        key={pm.name}
                        title={pm.name}
                        className="h-6 w-9 bg-white border border-cardBorder rounded-[2px] flex items-center justify-center overflow-hidden p-0.5"
                      >
                        <img src={pm.src} alt={pm.name} loading="lazy" className={pm.imgClass} />
                      </span>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
