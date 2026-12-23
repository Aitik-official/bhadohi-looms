'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  HelpCircle,
  Home,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ASSETS } from '@/data/catalog';

interface TrackedOrderItem {
  productId?: string;
  title: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  image?: string;
}

interface TrackedOrder {
  id: string;
  customerName: string;
  status: string;
  subtotal: number;
  currency: string;
  paymentMethod: string;
  shippingAddress?: string;
  promoCode?: string;
  discountAmount?: number;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  refundStatus?: string;
  createdAt: string;
  items: TrackedOrderItem[];
}

interface AccountOrderPreview {
  _id: string;
  status: string;
  subtotal: number;
  currency: string;
  createdAt: string;
  items: TrackedOrderItem[];
}

const TIMELINE_STAGES = [
  {
    key: 'confirmed',
    title: 'Order Confirmed',
    desc: 'Payment verified & carpet allocated at our Bhadohi studio.',
    icon: CheckCircle2,
  },
  {
    key: 'weaving',
    title: 'Loom Inspection & Finishing',
    desc: 'Hand-sheared, brushed, and steamed under artisan QC.',
    icon: Sparkles,
  },
  {
    key: 'shipped',
    title: 'Insured Express Transit',
    desc: 'Moisture-sealed protective roll dispatched with courier tracking.',
    icon: Truck,
  },
  {
    key: 'delivered',
    title: 'Delivered to Your Home',
    desc: 'Safely delivered and inspected at your doorstep.',
    icon: Home,
  },
] as const;

function resolveStageIndex(status: string): number {
  const s = status.toLowerCase();
  if (s === 'confirmed') return 0;
  if (s === 'weaving' || s === 'processing') return 1;
  if (s === 'shipped') return 2;
  if (s === 'delivered') return 3;
  return -1;
}

function estimateDeliveryWindow(createdAt: string): string {
  try {
    const start = new Date(createdAt);
    const minD = new Date(start);
    minD.setDate(start.getDate() + 4);
    const maxD = new Date(start);
    maxD.setDate(start.getDate() + 7);
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    return `${fmt(minD)} – ${fmt(maxD)}`;
  } catch {
    return '4–6 Business Days';
  }
}

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const { customer, t } = useStore();

  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [recentOrders, setRecentOrders] = useState<AccountOrderPreview[]>([]);
  const [copiedId, setCopiedId] = useState(false);

  const performLookup = useCallback(async (idValue: string, emailValue: string) => {
    const cleanId = idValue.trim();
    const cleanEmail = emailValue.trim();
    if (!cleanId || !cleanEmail) return;

    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderId=${encodeURIComponent(cleanId)}&email=${encodeURIComponent(cleanEmail)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Network error while checking order status. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Pre-fill customer email & fetch recent account orders for one-click lookup
  useEffect(() => {
    if (!customer) return;
    if (!email) setEmail(customer.email || '');

    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.orders)) {
          setRecentOrders(data.orders.slice(0, 4));
        }
      })
      .catch(() => {});
  }, [customer, email]);

  // Auto-run lookup if URL includes both ?orderId=... and ?email=...
  useEffect(() => {
    const qId = searchParams.get('orderId');
    const qEmail = searchParams.get('email') || customer?.email || '';
    if (qId && qEmail && !order && !loading && !error) {
      setOrderId(qId);
      setEmail(qEmail);
      performLookup(qId, qEmail);
    }
  }, [searchParams, customer?.email, order, loading, error, performLookup]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLookup(orderId, email);
  };

  const handleCopyOrderId = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const currentStepIdx = order ? resolveStageIndex(order.status) : -1;

  return (
    <div className="pb-16">
      {/* Header Banner */}
      <div className="bg-geometric-pattern py-7 md:py-10 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-accent font-bold mb-1.5">
            Bhadohi Looms • Insured Dispatch
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brandText">
            {t('trackYourOrder')}
          </h1>
          <p className="text-xs sm:text-sm text-brandMuted max-w-xl mx-auto mt-2">
            Follow your handcrafted carpet from artisan finishing in Bhadohi straight to your home.
            Enter either your full Order ID or 8-character reference code (e.g. #8F2C10A4).
          </p>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-4 sm:px-6 pt-8 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN: Lookup Form + Signed-in Quick Pick + Support Info */}
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleTrack}
              className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-4 shadow-sm"
            >
              <div className="border-b border-cardBorder pb-3">
                <h2 className="text-lg font-bold text-brandText">Locate Your Shipment</h2>
                <p className="text-xs text-brandMuted mt-0.5">
                  Requires the email address used at checkout for privacy.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-brandMuted mb-1">
                  Order ID / Reference Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="Full ID or 8-char code (e.g. #8F2C10A4)"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px] font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-brandMuted mb-1">
                  Checkout Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                />
              </div>

              {error && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-[3px]">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full text-xs py-3">
                <Search size={14} />
                {loading ? '...' : t('trackOrderBtn')}
              </button>
            </form>

            {/* Quick Pick for Logged-In Account Orders */}
            {customer && recentOrders.length > 0 && (
              <div className="bg-white border border-cardBorder rounded-[4px] p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-cardBorder pb-2.5">
                  <h3 className="text-sm font-bold text-brandText">Your Recent Orders</h3>
                  <Link href="/account" className="text-[11px] text-accent font-semibold hover:underline">
                    View All in Account
                  </Link>
                </div>
                <div className="space-y-2">
                  {recentOrders.map((ro) => (
                    <button
                      key={ro._id}
                      type="button"
                      onClick={() => {
                        setOrderId(ro._id);
                        setEmail(customer.email);
                        performLookup(ro._id, customer.email);
                      }}
                      className={`w-full text-left p-3 border rounded-[3px] text-xs transition-colors flex items-center justify-between gap-2 ${
                        order?.id === ro._id
                          ? 'bg-cardBg border-accent'
                          : 'bg-pageBg border-cardBorder hover:border-frameBorder'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-brandText">
                          #{ro._id.slice(-8).toUpperCase()}
                        </span>
                        <p className="text-[11px] text-brandMuted truncate">
                          {ro.items.map((it) => it.title).join(', ')}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 bg-white border border-cardBorder text-[10px] font-bold uppercase text-accent shrink-0">
                        {ro.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping Window & Concierge Card */}
            <div className="bg-cardBg border border-cardBorder rounded-[4px] p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-brandText flex items-center gap-2">
                <Clock size={15} className="text-accent" /> Standard Dispatch Timelines
              </h3>
              <div className="space-y-2 text-brandMuted leading-relaxed">
                <p>
                  <strong className="text-brandText">Ready-to-Ship Carpets:</strong> Quality-checked
                  and dispatched within 48 hours; delivered in 4–6 business days.
                </p>
                <p>
                  <strong className="text-brandText">Custom Loom Commissions:</strong> Crafted in
                  6–10 weeks depending on knot density, with loom progress updates.
                </p>
              </div>
              <div className="pt-2 border-t border-frameBorder/50 flex flex-wrap items-center justify-between gap-2">
                <Link
                  href="/pages/shipping"
                  className="text-accent font-semibold hover:underline inline-flex items-center gap-1"
                >
                  Shipping Policy <ArrowRight size={12} />
                </Link>
                <Link
                  href="/pages/contact"
                  className="text-brandText font-semibold hover:text-accent inline-flex items-center gap-1"
                >
                  <HelpCircle size={13} /> Support
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Tracking Result OR Fulfillment Overview */}
          <div className="lg:col-span-7">
            {!order ? (
              <div className="bg-white border border-cardBorder rounded-[4px] p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="border-b border-cardBorder pb-4">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-accent font-bold">
                    From Our Loom to Your Floor
                  </span>
                  <h2 className="text-2xl font-bold text-brandText mt-0.5">
                    What Happens After You Place an Order
                  </h2>
                  <p className="text-xs sm:text-sm text-brandMuted mt-1">
                    Enter your Order ID on the left to load your live shipment milestone tracker,
                    delivery address confirmation, and itemized carpet summary.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TIMELINE_STAGES.map((stage, idx) => {
                    const Icon = stage.icon;
                    return (
                      <div
                        key={stage.key}
                        className="bg-pageBg border border-cardBorder rounded-[3px] p-4 space-y-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-[3px] bg-headerBg text-gold flex items-center justify-center shrink-0">
                            <Icon size={15} />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                              Stage 0{idx + 1}
                            </span>
                            <h3 className="text-sm font-bold text-brandText">{stage.title}</h3>
                          </div>
                        </div>
                        <p className="text-xs text-brandMuted leading-relaxed">{stage.desc}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-cardBg border border-cardBorder rounded-[3px] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-brandText">
                    <ShieldCheck size={16} className="text-accent shrink-0" />
                    <span>
                      Signed in? Check all orders anytime in your Collector Account.
                    </span>
                  </div>
                  <Link href="/account" className="btn-outline bg-white text-xs px-4 py-2">
                    Go to Account
                  </Link>
                </div>
              </div>
            ) : (
              /* NEXT STEP RESULT VIEW */
              <div className="bg-white border border-cardBorder rounded-[4px] overflow-hidden shadow-sm">
                {/* Order Status Header */}
                <div className="bg-headerBg text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs uppercase tracking-[0.16em] text-gold font-bold">
                        Shipment Details
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyOrderId}
                        className="inline-flex items-center gap-1 text-[11px] bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded-[2px] text-[#E9DCC5]"
                      >
                        {copiedId ? <Check size={11} /> : <Copy size={11} />}
                        {copiedId ? 'Copied ID' : `#${order.id.slice(-8).toUpperCase()}`}
                      </button>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                      Order for {order.customerName}
                    </h2>
                    <p className="text-xs text-[#E9DCC5] mt-0.5">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · Est. Delivery: {estimateDeliveryWindow(order.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`px-3.5 py-1.5 rounded-[3px] text-xs font-bold uppercase tracking-wider ${
                      order.status.toLowerCase() === 'cancelled'
                        ? 'bg-red-600 text-white'
                        : 'bg-gold text-headerBg'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
                  {/* Live Progress Timeline */}
                  {order.status.toLowerCase() === 'cancelled' ? (
                    <div className="bg-red-50 border border-red-200 rounded-[3px] p-4 text-xs text-red-800">
                      This order has been cancelled. If a prepaid charge was captured, refunds clear
                      within 5–7 business days. Contact{' '}
                      <Link href="/pages/contact" className="underline font-semibold">
                        Client Support
                      </Link>{' '}
                      with Order #{order.id.slice(-8).toUpperCase()} for assistance.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-brandMuted">
                        Live Fulfillment Progress
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                        {TIMELINE_STAGES.map((stage, idx) => {
                          const Icon = stage.icon;
                          const completed = idx <= currentStepIdx;
                          const isCurrent = idx === currentStepIdx;
                          return (
                            <div
                              key={stage.key}
                              className={`p-3.5 rounded-[3px] border transition-colors ${
                                isCurrent
                                  ? 'bg-cardBg border-accent ring-1 ring-accent/25'
                                  : completed
                                  ? 'bg-pageBg border-emerald-700/35'
                                  : 'bg-white border-cardBorder opacity-65'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div
                                  className={`w-7 h-7 rounded-full flex items-center justify-center ${
                                    isCurrent
                                      ? 'bg-accent text-white'
                                      : completed
                                      ? 'bg-emerald-700 text-white'
                                      : 'bg-pageBg text-brandMuted border border-cardBorder'
                                  }`}
                                >
                                  {completed && !isCurrent ? (
                                    <Check size={14} />
                                  ) : (
                                    <Icon size={13} />
                                  )}
                                </div>
                                <span className="text-[10px] font-bold uppercase text-brandMuted">
                                  0{idx + 1}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-brandText">{stage.title}</p>
                              <p className="text-[11px] text-brandMuted mt-1 leading-snug">
                                {stage.desc}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Shipping Address & Tracking */}
                  {(order.shippingAddress || order.trackingNumber) && (
                    <div className="bg-pageBg border border-cardBorder rounded-[3px] p-4 space-y-2.5 text-xs">
                      {order.shippingAddress && (
                        <div className="flex items-start gap-3">
                          <MapPin size={16} className="text-accent shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-brandText uppercase tracking-wider text-[11px]">
                              Delivery Destination
                            </strong>
                            <p className="text-brandMuted mt-0.5 leading-relaxed">
                              {order.shippingAddress}
                            </p>
                          </div>
                        </div>
                      )}
                      {order.trackingNumber && (
                        <div className="flex items-start gap-3 pt-2 border-t border-cardBorder/80">
                          <Truck size={16} className="text-accent shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-brandText uppercase tracking-wider text-[11px]">
                              Courier &amp; Tracking
                            </strong>
                            <p className="text-brandText mt-0.5">
                              {order.courierName ? `${order.courierName} · ` : ''}
                              <span className="font-mono font-semibold">{order.trackingNumber}</span>
                              {order.trackingUrl && (
                                <>
                                  {' · '}
                                  <a
                                    href={order.trackingUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-accent font-semibold underline"
                                  >
                                    Track Shipment ↗
                                  </a>
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Itemized Order Breakdown */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-brandMuted">
                      Pieces in This Shipment ({order.items.length})
                    </h3>
                    <div className="border border-cardBorder rounded-[3px] divide-y divide-cardBorder">
                      {order.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {it.image ? (
                              <img
                                src={it.image}
                                alt={it.title}
                                className="w-12 h-12 object-cover rounded-[3px] border border-cardBorder shrink-0"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                                }}
                              />
                            ) : (
                              <div className="w-12 h-12 bg-cardBg border border-cardBorder rounded-[3px] flex items-center justify-center shrink-0">
                                <Package size={16} className="text-brandMuted" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-brandText truncate">{it.title}</p>
                              <p className="text-[11px] text-brandMuted">
                                Size: {it.size} · Color: {it.color} · Qty: {it.quantity}
                              </p>
                            </div>
                          </div>
                          <strong className="text-brandText shrink-0">
                            {order.currency} {(it.price * it.quantity).toLocaleString()}
                          </strong>
                        </div>
                      ))}
                    </div>

                    {/* Totals Footer */}
                    <div className="bg-pageBg border border-cardBorder rounded-[3px] p-4 space-y-1.5 text-xs">
                      <div className="flex justify-between text-brandMuted">
                        <span>Insured Express Shipping</span>
                        <span className="font-semibold text-emerald-800">Free</span>
                      </div>
                      {Boolean(order.discountAmount && order.discountAmount > 0) && (
                        <div className="flex justify-between text-emerald-800">
                          <span>Promo Savings ({order.promoCode || 'DISCOUNT'})</span>
                          <strong>
                            -{order.currency} {order.discountAmount?.toLocaleString()}
                          </strong>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-cardBorder text-sm font-bold text-brandText">
                        <span>Total Paid ({order.paymentMethod.toUpperCase()})</span>
                        <span>
                          {order.currency} {order.subtotal.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Next Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-cardBorder">
                    <Link
                      href="/pages/returns"
                      className="text-xs font-semibold text-brandMuted hover:text-accent"
                    >
                      No-Return / Final Sale Policy &rarr;
                    </Link>
                    <div className="flex flex-wrap gap-2">
                      <Link href="/pages/contact" className="btn-outline text-xs px-4 py-2">
                        Need Help?
                      </Link>
                      <Link href="/collections/all" className="btn-primary text-xs px-4 py-2">
                        Continue Shopping
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-site mx-auto px-6 py-16 text-center text-brandMuted">
          Loading shipment tracker...
        </div>
      }
    >
      <TrackOrderInner />
    </Suspense>
  );
}
