'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Edit3,
  Heart,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Plus,
  Printer,
  Ruler,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import { CustomerAddress, useStore } from '@/context/StoreContext';
import { AccountProfilePanel } from '@/components/AccountProfilePanel';
import { PaginationBar } from '@/components/PaginationBar';
import { TaxInvoiceModal } from '@/components/TaxInvoiceModal';

interface OrderItemLine {
  productId?: string;
  title: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  image?: string;
}

interface CustomerOrder {
  _id: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  subtotal: number;
  currency: string;
  status: string;
  paymentMethod?: string;
  shippingAddress?: string;
  promoCode?: string;
  discountAmount?: number;
  codFee?: number;
  gstRate?: number;
  taxAmount?: number;
  orderNote?: string;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  refundStatus?: string;
  createdAt: string;
  items: OrderItemLine[];
}

interface CustomRequestItem {
  _id: string;
  productId: string;
  productTitle: string;
  widthFt: number;
  lengthFt: number;
  estimatedPrice: number;
  finalPrice?: number | null;
  leadTime?: string;
  cadUrl?: string;
  adminNote?: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: string;
  status: string;
  createdAt: string;
}

interface InquiryItem {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  message: string;
  status?: string;
  createdAt: string;
}

type AccountTab = 'overview' | 'orders' | 'custom' | 'inquiries' | 'addresses' | 'profile';

const STATUS_BADGE: Record<string, string> = {
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  weaving: 'bg-amber-50 text-amber-800 border-amber-200',
  processing: 'bg-amber-50 text-amber-800 border-amber-200',
  shipped: 'bg-sky-50 text-sky-800 border-sky-200',
  delivered: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  cancelled: 'bg-red-50 text-red-800 border-red-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'in-review': 'bg-sky-50 text-sky-800 border-sky-200',
  resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  quoted: 'bg-sky-50 text-sky-800 border-sky-200',
  accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-emerald-100 text-emerald-900 border-emerald-300',
};

function formatOrderDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function AccountPage() {
  const router = useRouter();
  const {
    customer,
    refreshCustomer,
    logoutCustomer,
    cart,
    cartCount,
    cartSubtotal,
    wishlist,
    siteMedia,
    commerceConfig,
    formatPrice,
    setIsCartOpen,
    t,
  } = useStore();

  const [tab, setTab] = useState<AccountTab>('overview');
  const [printingOrder, setPrintingOrder] = useState<CustomerOrder | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomRequestItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Address form state
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrCountry, setAddrCountry] = useState('India');
  const [addrDefault, setAddrDefault] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [addrMsg, setAddrMsg] = useState<string | null>(null);

  // Order filter & list pagination
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [ordersPage, setOrdersPage] = useState(1);
  const [customPage, setCustomPage] = useState(1);
  const [inqPage, setInqPage] = useState(1);
  const ACCOUNT_ORDERS_PER_PAGE = 5;
  const ACCOUNT_CUSTOM_PER_PAGE = 6;
  const ACCOUNT_INQ_PER_PAGE = 5;

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.replace('/login');
          return;
        }
        setOrders(data.orders || []);
        setCustomRequests(data.customRequests || []);
        setInquiries(data.inquiries || []);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const initials = useMemo(() => {
    const raw = (customer?.name || 'C').trim();
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return raw.slice(0, 2).toUpperCase();
  }, [customer?.name]);

  const defaultAddress = useMemo(() => {
    if (!customer?.addresses?.length) return null;
    return customer.addresses.find((a) => a.isDefault) || customer.addresses[0];
  }, [customer?.addresses]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status.toLowerCase() === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const resetAddressForm = () => {
    setEditingIdx(null);
    setAddrLabel('Home');
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrPostal('');
    setAddrCountry('India');
    setAddrDefault(false);
  };

  const handleEditAddress = (addr: CustomerAddress, idx: number) => {
    setEditingIdx(idx);
    setAddrLabel(addr.label || 'Home');
    setAddrLine1(addr.line1 || '');
    setAddrCity(addr.city || '');
    setAddrState(addr.state || '');
    setAddrPostal(addr.postalCode || '');
    setAddrCountry(addr.country || 'India');
    setAddrDefault(Boolean(addr.isDefault));
    setAddrMsg(null);
  };

  const persistAddresses = async (next: CustomerAddress[], successText: string) => {
    setSavingAddr(true);
    setAddrMsg(null);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addresses: next }),
      });
      if (res.ok) {
        await refreshCustomer();
        setAddrMsg(successText);
        resetAddressForm();
      }
    } finally {
      setSavingAddr(false);
    }
  };

  const handleSubmitAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    const existing = [...(customer.addresses || [])];
    const shouldBeDefault = addrDefault || existing.length === 0;
    const entry: CustomerAddress = {
      label: addrLabel.trim() || 'Home',
      line1: addrLine1.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      postalCode: addrPostal.trim(),
      country: addrCountry.trim() || 'India',
      isDefault: shouldBeDefault,
    };

    const base = shouldBeDefault
      ? existing.map((a) => ({ ...a, isDefault: false }))
      : existing;

    if (editingIdx !== null && base[editingIdx]) {
      base[editingIdx] = { ...base[editingIdx], ...entry };
      await persistAddresses(base, 'Delivery address updated.');
    } else {
      await persistAddresses([...base, entry], 'New delivery address saved.');
    }
  };

  const handleSetDefaultAddress = async (idx: number) => {
    if (!customer) return;
    const next = customer.addresses.map((a, i) => ({
      ...a,
      isDefault: i === idx,
    }));
    await persistAddresses(next, 'Default shipping address updated.');
  };

  const handleDeleteAddress = async (idx: number) => {
    if (!customer) return;
    const remaining = customer.addresses.filter((_, i) => i !== idx);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    await persistAddresses(remaining, 'Address removed.');
  };

  if (loading || !customer) {
    return (
      <div className="max-w-site mx-auto px-4 sm:px-6 py-16 text-center text-brandMuted">
        Loading your Bhadohi Looms account...
      </div>
    );
  }

  const navItems: { key: AccountTab; label: string; badge?: number; icon: React.ReactNode }[] = [
    { key: 'overview', label: t('accountOverview'), icon: <Compass size={15} /> },
    { key: 'orders', label: t('orderHistory'), badge: orders.length, icon: <Package size={15} /> },
    { key: 'custom', label: t('customLoomQuotes'), badge: customRequests.length, icon: <Scissors size={15} /> },
    { key: 'inquiries', label: 'Support Inquiries', badge: inquiries.length, icon: <MessageSquare size={15} /> },
    { key: 'addresses', label: t('deliveryAddresses'), badge: customer.addresses.length, icon: <MapPin size={15} /> },
    { key: 'profile', label: t('profileSettings'), icon: <UserIcon size={15} /> },
  ];

  return (
    <div className="pb-16">
      <div className={printingOrder ? 'print:hidden' : ''}>
      {/* Editorial Member Header */}
      <div className="bg-geometric-pattern py-6 md:py-9">
        <div className="max-w-site mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left min-w-0 max-w-full">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-headerBg text-gold border-2 border-gold/50 flex items-center justify-center font-serif text-xl sm:text-2xl font-bold shrink-0 shadow-sm">
              {initials}
            </div>
            <div className="min-w-0 max-w-full">
              <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
                Bhadohi Looms • Collector Account
              </span>
              <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-brandText break-words">
                Welcome back, {customer.name}
              </h1>
              <p className="text-xs sm:text-sm text-brandMuted mt-0.5 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
                <span className="break-all">{customer.email}</span>
                {customer.phone && (
                  <span className="inline-flex items-center gap-1">
                    · <Phone size={12} className="text-accent" /> {customer.phone}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link href="/collections/all" className="btn-primary text-xs px-4 py-2.5">
              Browse Carpets <ArrowRight size={13} />
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logoutCustomer();
                router.push('/');
              }}
              className="btn-outline bg-white/80 py-2.5 px-4 text-xs"
            >
              <LogOut size={14} /> {t('signOut')}
            </button>
          </div>
        </div>
      </div>
      <div className="fringe-divider" />

      {/* Main Layout */}
      <div className="max-w-site mx-auto px-4 sm:px-6 pt-7 md:pt-9">
        {/* Mobile Horizontal Tabs */}
        <div className="lg:hidden flex gap-2 overflow-x-auto pb-3 mb-5 border-b border-cardBorder">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-[3px] border whitespace-nowrap transition-colors ${
                tab === item.key
                  ? 'bg-headerBg text-white border-headerBg'
                  : 'bg-white text-brandText border-frameBorder'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.badge === 'number' && (
                <span
                  className={`px-1.5 py-0.5 rounded-[2px] text-[10px] ${
                    tab === item.key ? 'bg-white/20 text-white' : 'bg-cardBg text-brandMuted'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Account Rail */}
          <aside className="hidden lg:block lg:col-span-3 space-y-5 sticky top-24">
            <nav className="bg-white border border-cardBorder rounded-[4px] p-2 space-y-1 shadow-sm">
              {navItems.map((item) => {
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[3px] text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-headerBg text-white'
                        : 'text-brandText hover:bg-pageBg'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span className={active ? 'text-gold' : 'text-accent'}>{item.icon}</span>
                      {item.label}
                    </span>
                    {typeof item.badge === 'number' && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded-[2px] ${
                          active ? 'bg-white/15 text-white' : 'bg-cardBg text-brandMuted'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Shortcuts Card */}
            <div className="bg-cardBg border border-cardBorder rounded-[4px] p-4 space-y-2.5">
              <span className="block text-[10px] uppercase tracking-[0.16em] font-bold text-accent">
                Quick Shortcuts
              </span>
              <Link
                href="/pages/wishlist"
                className="flex items-center justify-between text-xs font-semibold text-brandText hover:text-accent py-1"
              >
                <span className="inline-flex items-center gap-2">
                  <Heart size={14} className="text-accent" /> Saved Wishlist
                </span>
                <span className="text-brandMuted">{wishlist.length}</span>
              </Link>
              <Link
                href="/cart"
                className="flex items-center justify-between text-xs font-semibold text-brandText hover:text-accent py-1"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag size={14} className="text-accent" /> Shopping Bag
                </span>
                <span className="text-brandMuted">{cartCount}</span>
              </Link>
              <Link
                href="/track-order"
                className="flex items-center justify-between text-xs font-semibold text-brandText hover:text-accent py-1"
              >
                <span className="inline-flex items-center gap-2">
                  <Truck size={14} className="text-accent" /> Track an Order
                </span>
                <ArrowRight size={12} />
              </Link>
              <Link
                href="/pages/size-guide"
                className="flex items-center justify-between text-xs font-semibold text-brandText hover:text-accent py-1"
              >
                <span className="inline-flex items-center gap-2">
                  <Ruler size={14} className="text-accent" /> Room Size Guide
                </span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </aside>

          {/* Main Workspace */}
          <main className="lg:col-span-9 space-y-6">
            {/* OVERVIEW TAB */}
            {tab === 'overview' && (
              <>
                {/* 4 Key Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="bg-white border border-cardBorder hover:border-frameBorder rounded-[4px] p-4 sm:p-5 text-left transition-all"
                  >
                    <div className="flex items-center justify-between text-brandMuted text-xs">
                      <span>Orders</span>
                      <Package size={15} className="text-accent" />
                    </div>
                    <strong className="block text-2xl sm:text-3xl font-serif text-brandText mt-1.5">
                      {orders.length}
                    </strong>
                    <span className="text-[11px] text-accent font-semibold mt-1 inline-block">
                      View history &rarr;
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab('addresses')}
                    className="bg-white border border-cardBorder hover:border-frameBorder rounded-[4px] p-4 sm:p-5 text-left transition-all"
                  >
                    <div className="flex items-center justify-between text-brandMuted text-xs">
                      <span>Saved Addresses</span>
                      <MapPin size={15} className="text-accent" />
                    </div>
                    <strong className="block text-2xl sm:text-3xl font-serif text-brandText mt-1.5">
                      {customer.addresses.length}
                    </strong>
                    <span className="text-[11px] text-accent font-semibold mt-1 inline-block">
                      Manage shipping &rarr;
                    </span>
                  </button>

                  <Link
                    href="/pages/wishlist"
                    className="bg-white border border-cardBorder hover:border-frameBorder rounded-[4px] p-4 sm:p-5 text-left transition-all block"
                  >
                    <div className="flex items-center justify-between text-brandMuted text-xs">
                      <span>Wishlist Items</span>
                      <Heart size={15} className="text-accent" />
                    </div>
                    <strong className="block text-2xl sm:text-3xl font-serif text-brandText mt-1.5">
                      {wishlist.length}
                    </strong>
                    <span className="text-[11px] text-accent font-semibold mt-1 inline-block">
                      Open wishlist &rarr;
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="bg-white border border-cardBorder hover:border-frameBorder rounded-[4px] p-4 sm:p-5 text-left transition-all"
                  >
                    <div className="flex items-center justify-between text-brandMuted text-xs">
                      <span>Active Bag</span>
                      <ShoppingBag size={15} className="text-accent" />
                    </div>
                    <strong className="block text-2xl sm:text-3xl font-serif text-brandText mt-1.5">
                      {cartCount}
                    </strong>
                    <span className="text-[11px] text-accent font-semibold mt-1 inline-block">
                      {cartCount > 0 ? `${formatPrice(cartSubtotal)} →` : 'Bag empty'}
                    </span>
                  </button>
                </div>

                {/* Middle Split: Recent Orders + Active Bag & Default Address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Recent Orders Panel */}
                  <div className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-cardBorder">
                        <h2 className="text-lg font-bold text-brandText">Recent Orders</h2>
                        {orders.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setTab('orders')}
                            className="text-xs font-semibold text-accent hover:underline"
                          >
                            See all ({orders.length})
                          </button>
                        )}
                      </div>

                      {orders.length === 0 ? (
                        <div className="bg-pageBg border border-cardBorder rounded-[3px] p-5 text-center space-y-3">
                          <Sparkles size={22} className="text-gold mx-auto" />
                          <h3 className="text-base font-bold text-brandText">
                            Ready for Your First Bhadohi Loom Piece
                          </h3>
                          <p className="text-xs text-brandMuted leading-relaxed">
                            Explore hand-knotted wool &amp; silk weaves or measure your room with our
                            interactive size studio.
                          </p>
                          <div className="flex flex-wrap justify-center gap-2 pt-1">
                            <Link href="/collections/best-seller" className="btn-primary text-xs px-4 py-2">
                              Shop Bestsellers
                            </Link>
                            <Link href="/pages/size-guide" className="btn-outline bg-white text-xs px-4 py-2">
                              Size Recommender
                            </Link>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {orders.slice(0, 2).map((ord) => (
                            <div
                              key={ord._id}
                              className="bg-pageBg border border-cardBorder rounded-[3px] p-3.5 text-xs space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono font-bold text-brandText">
                                  #{ord._id.slice(-8).toUpperCase()}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-[2px] border text-[10px] font-bold uppercase ${
                                    STATUS_BADGE[ord.status.toLowerCase()] ||
                                    'bg-white text-brandText border-cardBorder'
                                  }`}
                                >
                                  {ord.status}
                                </span>
                              </div>
                              <p className="text-brandMuted line-clamp-1">
                                {ord.items.map((it) => `${it.quantity}× ${it.title}`).join(', ')}
                              </p>
                              <div className="flex items-center justify-between pt-1 text-[11px] text-brandMuted">
                                <span>{formatOrderDate(ord.createdAt)}</span>
                                <strong className="text-brandText">
                                  {ord.currency} {ord.subtotal.toLocaleString()}
                                </strong>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-cardBorder flex flex-wrap items-center justify-between gap-2 text-xs">
                      <Link href="/track-order" className="text-accent font-semibold hover:underline inline-flex items-center gap-1">
                        <Truck size={13} /> Track Shipment Status
                      </Link>
                      {customRequests.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setTab('custom')}
                          className="text-brandMuted hover:text-brandText font-medium"
                        >
                          {customRequests.length} Custom Quote(s)
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Active Shopping Bag + Default Delivery Address */}
                  <div className="space-y-5">
                    {/* Bag Preview */}
                    <div className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-cardBorder">
                        <h2 className="text-lg font-bold text-brandText">Items in Your Bag</h2>
                        {cartCount > 0 && (
                          <span className="text-xs font-bold text-accent">
                            {formatPrice(cartSubtotal)}
                          </span>
                        )}
                      </div>

                      {cart.length === 0 ? (
                        <div className="text-xs text-brandMuted space-y-2">
                          <p>Your shopping bag is currently empty.</p>
                          <Link
                            href={wishlist.length > 0 ? '/pages/wishlist' : '/collections/all'}
                            className="inline-flex items-center gap-1 text-accent font-bold hover:underline"
                          >
                            {wishlist.length > 0
                              ? `Review ${wishlist.length} item(s) in your wishlist`
                              : 'Discover handwoven carpets'}
                            <ArrowRight size={13} />
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {cart.slice(0, 2).map((line, i) => (
                            <div
                              key={`${line.product.id}-${line.size}-${line.color}-${i}`}
                              className="flex items-center gap-3 text-xs"
                            >
                              <img
                                src={line.product.image}
                                alt={line.product.title}
                                className="w-12 h-12 object-cover rounded-[3px] border border-cardBorder shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-brandText truncate">
                                  {line.product.title}
                                </p>
                                <p className="text-[11px] text-brandMuted">
                                  {line.size} · {line.color} · Qty {line.quantity}
                                </p>
                              </div>
                              <span className="font-bold text-brandText shrink-0">
                                {formatPrice(line.unitPrice * line.quantity)}
                              </span>
                            </div>
                          ))}
                          {cart.length > 2 && (
                            <p className="text-[11px] text-brandMuted">
                              + {cart.length - 2} more item(s) in bag
                            </p>
                          )}
                          <div className="pt-2 flex flex-wrap gap-2">
                            <Link href="/cart" className="btn-primary text-xs px-4 py-2">
                              Review Bag &amp; Checkout
                            </Link>
                            <button
                              type="button"
                              onClick={() => setIsCartOpen(true)}
                              className="btn-outline text-xs px-3.5 py-2"
                            >
                              Open Drawer
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Default Shipping Address Preview */}
                    <div className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-cardBorder">
                        <h2 className="text-lg font-bold text-brandText">Default Shipping Address</h2>
                        <button
                          type="button"
                          onClick={() => setTab('addresses')}
                          className="text-xs font-semibold text-accent hover:underline"
                        >
                          {defaultAddress ? 'Edit' : 'Add'}
                        </button>
                      </div>

                      {defaultAddress ? (
                        <div className="text-xs space-y-1">
                          <span className="inline-block px-2 py-0.5 bg-cardBg border border-cardBorder font-bold text-[10px] uppercase rounded-[2px]">
                            {defaultAddress.label} • Default
                          </span>
                          <p className="font-semibold text-brandText pt-1">{defaultAddress.line1}</p>
                          <p className="text-brandMuted">
                            {defaultAddress.city}
                            {defaultAddress.state ? `, ${defaultAddress.state}` : ''} —{' '}
                            {defaultAddress.postalCode}
                          </p>
                          <p className="text-brandMuted">{defaultAddress.country}</p>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3 text-xs text-brandMuted">
                          <span>Save a default address for faster one-click checkout.</span>
                          <button
                            type="button"
                            onClick={() => setTab('addresses')}
                            className="btn-outline px-3 py-1.5 text-xs shrink-0"
                          >
                            <Plus size={13} /> Add
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Member Concierge Banner */}
                <div className="bg-cardBg border border-cardBorder rounded-[4px] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={22} className="text-accent shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-base font-bold text-brandText">
                        Bhadohi Looms Collector Privileges
                      </h3>
                      <p className="text-xs text-brandMuted mt-0.5">
                        30-day risk-free home trial on standard sizes, insured express delivery, and
                        complimentary CAD mockups on bespoke loom commissions.
                      </p>
                    </div>
                  </div>
                  <Link href="/pages/custom-carpets" className="btn-dark text-xs px-4 py-2.5 shrink-0">
                    Request Custom Loom
                  </Link>
                </div>
              </>
            )}

            {/* ORDERS TAB */}
            {tab === 'orders' && (
              <div className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cardBorder">
                  <div>
                    <h2 className="text-xl font-bold text-brandText">Order History</h2>
                    <p className="text-xs text-brandMuted">
                      Track shipments, review itemized sizes, and download details.
                    </p>
                  </div>
                  {orders.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {['all', 'confirmed', 'weaving', 'shipped', 'delivered', 'cancelled'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setOrderStatusFilter(st);
                            setOrdersPage(1);
                          }}
                          className={`px-2.5 py-1 text-[11px] font-semibold uppercase rounded-[2px] border transition-colors ${
                            orderStatusFilter === st
                              ? 'bg-headerBg text-white border-headerBg'
                              : 'bg-pageBg text-brandMuted border-cardBorder hover:text-brandText'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="py-10 text-center space-y-3">
                    <Package size={28} className="mx-auto text-brandMuted" />
                    <p className="text-sm font-semibold text-brandText">
                      {orders.length === 0
                        ? "You haven't placed any carpet orders yet."
                        : `No orders with status "${orderStatusFilter}".`}
                    </p>
                    <Link href="/collections/all" className="btn-primary text-xs px-5 py-2.5">
                      Explore Our Collections
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders
                      .slice(
                        (ordersPage - 1) * ACCOUNT_ORDERS_PER_PAGE,
                        ordersPage * ACCOUNT_ORDERS_PER_PAGE
                      )
                      .map((ord) => (
                      <div
                        key={ord._id}
                        className="border border-cardBorder rounded-[4px] overflow-hidden"
                      >
                        <div className="bg-pageBg px-4 py-3 border-b border-cardBorder flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono font-bold text-brandText">
                              Order #{ord._id.slice(-8).toUpperCase()}
                            </span>
                            <span className="text-brandMuted">{formatOrderDate(ord.createdAt)}</span>
                            {ord.paymentMethod && (
                              <span className="text-[11px] uppercase font-semibold text-brandMuted">
                                · {ord.paymentMethod}
                              </span>
                            )}
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-[2px] border text-[10px] font-bold uppercase ${
                              STATUS_BADGE[ord.status.toLowerCase()] ||
                              'bg-white text-brandText border-cardBorder'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </div>

                        <div className="p-4 space-y-3">
                          {ord.items.map((it, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-3 text-xs pb-2 last:pb-0 border-b last:border-b-0 border-cardBorder/60"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {it.image ? (
                                  <img
                                    src={it.image}
                                    alt={it.title}
                                    className="w-11 h-11 object-cover rounded-[3px] border border-cardBorder shrink-0"
                                  />
                                ) : (
                                  <div className="w-11 h-11 bg-cardBg border border-cardBorder rounded-[3px] flex items-center justify-center shrink-0">
                                    <Package size={15} className="text-brandMuted" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="font-semibold text-brandText truncate">{it.title}</p>
                                  <p className="text-[11px] text-brandMuted">
                                    Size: {it.size} · Color: {it.color} · Qty: {it.quantity}
                                  </p>
                                </div>
                              </div>
                              <span className="font-bold text-brandText shrink-0">
                                {ord.currency} {(it.price * it.quantity).toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="bg-pageBg/60 px-4 py-2.5 border-t border-cardBorder flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="text-brandMuted min-w-0 max-w-full sm:max-w-md space-y-0.5">
                            {ord.shippingAddress && (
                              <p className="truncate">Ship to: {ord.shippingAddress}</p>
                            )}
                            {ord.trackingNumber && (
                              <p className="text-accent font-medium">
                                {ord.courierName ? `${ord.courierName} · ` : ''}
                                Tracking: <span className="font-mono">{ord.trackingNumber}</span>
                                {ord.trackingUrl && (
                                  <>
                                    {' · '}
                                    <a
                                      href={ord.trackingUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline font-semibold"
                                    >
                                      Courier Link ↗
                                    </a>
                                  </>
                                )}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                            <span className="font-bold text-brandText">
                              Total: {ord.currency} {ord.subtotal.toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPrintingOrder(ord)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 border border-frameBorder bg-white hover:border-accent hover:text-accent font-semibold rounded-[2px] text-[11px]"
                            >
                              <Printer size={12} /> Invoice
                            </button>
                            <Link
                              href={`/track-order?orderId=${encodeURIComponent(
                                ord._id
                              )}&email=${encodeURIComponent(customer.email)}`}
                              className="text-accent font-semibold hover:underline inline-flex items-center gap-1"
                            >
                              Track <ArrowRight size={12} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                    <PaginationBar
                      total={filteredOrders.length}
                      page={ordersPage}
                      pageSize={ACCOUNT_ORDERS_PER_PAGE}
                      onPageChange={setOrdersPage}
                      itemLabel="orders"
                    />
                  </div>
                )}
              </div>
            )}

            {/* CUSTOM LOOM QUOTES TAB */}
            {tab === 'custom' && (
              <div className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cardBorder">
                  <div>
                    <h2 className="text-xl font-bold text-brandText">Custom Loom Quotes</h2>
                    <p className="text-xs text-brandMuted">
                      Bespoke dimension inquiries submitted with {customer.email}.
                    </p>
                  </div>
                  <Link href="/pages/custom-carpets" className="btn-primary text-xs px-4 py-2">
                    <Plus size={13} /> New Custom Request
                  </Link>
                </div>

                {customRequests.length === 0 ? (
                  <div className="py-10 text-center space-y-3">
                    <Scissors size={28} className="mx-auto text-brandMuted" />
                    <p className="text-sm font-semibold text-brandText">
                      No custom carpet requests submitted yet.
                    </p>
                    <p className="text-xs text-brandMuted max-w-md mx-auto">
                      Need a specific hallway length, round dining diameter, or custom color palette?
                      Commission a bespoke Bhadohi weave with zero extra customization fee.
                    </p>
                    <Link href="/pages/custom-carpets" className="btn-outline text-xs px-5 py-2.5">
                      Open Custom Carpet Atelier
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {customRequests
                        .slice(
                          (customPage - 1) * ACCOUNT_CUSTOM_PER_PAGE,
                          customPage * ACCOUNT_CUSTOM_PER_PAGE
                        )
                        .map((req) => (
                      <div
                        key={req._id}
                        className="border border-cardBorder rounded-[4px] p-4 space-y-2 text-xs bg-pageBg/40"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <strong className="text-sm text-brandText">{req.productTitle}</strong>
                          <span
                            className={`px-2 py-0.5 rounded-[2px] border text-[10px] font-bold uppercase ${
                              STATUS_BADGE[req.status.toLowerCase()] ||
                              'bg-white text-brandText border-cardBorder'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <p className="text-brandMuted">
                          Dimensions:{' '}
                          <strong className="text-brandText">
                            {req.widthFt} × {req.lengthFt} ft
                          </strong>{' '}
                          ({Math.round(req.widthFt * req.lengthFt)} sq. ft.)
                        </p>
                        <p className="text-brandMuted">
                          Estimated Quote:{' '}
                          <strong className="text-accent">
                            {formatPrice(req.estimatedPrice)}
                          </strong>
                        </p>
                        {(req.customerEmail || req.customerPhone) && (
                          <p className="text-brandMuted flex flex-wrap gap-x-3 gap-y-0.5 text-[11px]">
                            {req.customerEmail && <span>Email: {req.customerEmail}</span>}
                            {req.customerPhone && <span>Phone: {req.customerPhone}</span>}
                          </p>
                        )}
                        {typeof req.finalPrice === 'number' && req.finalPrice > 0 && (
                          <p className="text-emerald-800 font-semibold">
                            Confirmed Studio Quote: {formatPrice(req.finalPrice)}
                            {req.leadTime ? ` · Lead time: ${req.leadTime}` : ''}
                          </p>
                        )}
                        {(!req.finalPrice || req.finalPrice <= 0) && req.leadTime && (
                          <p className="text-brandText">
                            Lead Time: <strong>{req.leadTime}</strong>
                          </p>
                        )}
                        {req.cadUrl && (
                          <p>
                            <a
                              href={req.cadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent font-semibold underline"
                            >
                              View CAD Artwork / Mock-up ↗
                            </a>
                          </p>
                        )}
                        {req.adminNote && (
                          <p className="text-brandText bg-emerald-50/70 border border-emerald-200 p-2 rounded-[2px]">
                            <strong className="block text-[10px] uppercase text-emerald-800">
                              Studio Note
                            </strong>
                            {req.adminNote}
                          </p>
                        )}
                        {req.notes && (
                          <p className="text-brandMuted italic bg-white border border-cardBorder p-2 rounded-[2px]">
                            &ldquo;{req.notes}&rdquo;
                          </p>
                        )}
                        <p className="text-[11px] text-brandMuted pt-1">
                          Submitted {formatOrderDate(req.createdAt)}
                        </p>
                      </div>
                    ))}
                    </div>
                    <PaginationBar
                      total={customRequests.length}
                      page={customPage}
                      pageSize={ACCOUNT_CUSTOM_PER_PAGE}
                      onPageChange={setCustomPage}
                      itemLabel="quotes"
                    />
                  </div>
                )}
              </div>
            )}

            {/* SUPPORT INQUIRIES TAB (Status Only) */}
            {tab === 'inquiries' && (
              <div className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cardBorder">
                  <div>
                    <h2 className="text-xl font-bold text-brandText">Support Inquiries</h2>
                    <p className="text-xs text-brandMuted">
                      Track the review status of contact messages sent with {customer.email}.
                    </p>
                  </div>
                  <Link href="/pages/contact" className="btn-primary text-xs px-4 py-2">
                    <Plus size={13} /> New Inquiry
                  </Link>
                </div>

                {inquiries.length === 0 ? (
                  <div className="py-10 text-center space-y-3">
                    <MessageSquare size={28} className="mx-auto text-brandMuted" />
                    <p className="text-sm font-semibold text-brandText">
                      No inquiries submitted yet.
                    </p>
                    <p className="text-xs text-brandMuted max-w-md mx-auto">
                      Questions about sizing, custom weaving, or existing orders submitted via our Contact page will show their review status here.
                    </p>
                    <Link href="/pages/contact" className="btn-outline text-xs px-5 py-2.5">
                      Contact Concierge
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries
                      .slice(
                        (inqPage - 1) * ACCOUNT_INQ_PER_PAGE,
                        inqPage * ACCOUNT_INQ_PER_PAGE
                      )
                      .map((inq) => {
                      const statusKey = (inq.status || 'pending').toLowerCase();
                      const statusLabel =
                        statusKey === 'in-review'
                          ? 'In Review'
                          : statusKey === 'resolved'
                          ? 'Resolved'
                          : 'Pending';
                      return (
                        <div
                          key={inq._id}
                          className="border border-cardBorder rounded-[4px] p-4 space-y-2 text-xs bg-pageBg/40"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[11px] text-brandMuted">
                              Submitted {formatOrderDate(inq.createdAt)}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-[2px] border text-[10px] font-bold uppercase ${
                                STATUS_BADGE[statusKey] ||
                                'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                          {(inq.email || inq.phone) && (
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-brandMuted">
                              {inq.email && (
                                <span>
                                  Email: <strong className="text-brandText">{inq.email}</strong>
                                </span>
                              )}
                              {inq.phone && (
                                <span>
                                  Phone: <strong className="text-brandText">{inq.phone}</strong>
                                </span>
                              )}
                            </div>
                          )}
                          <p className="text-brandText whitespace-pre-wrap leading-relaxed bg-white border border-cardBorder p-3 rounded-[2px]">
                            {inq.message}
                          </p>
                        </div>
                      );
                    })}
                    <PaginationBar
                      total={inquiries.length}
                      page={inqPage}
                      pageSize={ACCOUNT_INQ_PER_PAGE}
                      onPageChange={setInqPage}
                      itemLabel="inquiries"
                    />
                  </div>
                )}
              </div>
            )}

            {/* ADDRESSES TAB */}
            {tab === 'addresses' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white border border-cardBorder rounded-[4px] p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cardBorder pb-3">
                    <h2 className="text-lg font-bold text-brandText">Saved Delivery Addresses</h2>
                    <span className="text-xs text-brandMuted">
                      {customer.addresses.length} saved
                    </span>
                  </div>

                  {addrMsg && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-[3px] text-xs flex items-center gap-2">
                      <CheckCircle2 size={14} /> {addrMsg}
                    </div>
                  )}

                  {customer.addresses.length === 0 ? (
                    <div className="py-8 text-center text-xs text-brandMuted space-y-1.5">
                      <MapPin size={24} className="mx-auto text-brandMuted/70" />
                      <p className="font-semibold text-brandText">No saved addresses yet.</p>
                      <p>Add your primary home or studio address using the form.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {customer.addresses.map((addr, idx) => (
                        <div
                          key={addr._id || idx}
                          className={`border rounded-[4px] p-4 text-xs flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                            addr.isDefault
                              ? 'border-accent/50 bg-pageBg/70'
                              : 'border-cardBorder bg-white'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <strong className="text-sm text-brandText">{addr.label}</strong>
                              {addr.isDefault && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-headerBg text-gold text-[10px] font-bold uppercase rounded-[2px]">
                                  <Star size={10} fill="currentColor" /> Default
                                </span>
                              )}
                            </div>
                            <p className="text-brandText">{addr.line1}</p>
                            <p className="text-brandMuted">
                              {addr.city}
                              {addr.state ? `, ${addr.state}` : ''} — {addr.postalCode},{' '}
                              {addr.country}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {!addr.isDefault && (
                              <button
                                type="button"
                                disabled={savingAddr}
                                onClick={() => handleSetDefaultAddress(idx)}
                                className="px-2.5 py-1 border border-frameBorder rounded-[2px] text-[11px] font-semibold text-brandText hover:border-accent"
                              >
                                Set Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEditAddress(addr, idx)}
                              aria-label="Edit address"
                              className="p-1.5 text-brandMuted hover:text-accent border border-cardBorder rounded-[2px]"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={savingAddr}
                              onClick={() => handleDeleteAddress(idx)}
                              aria-label="Delete address"
                              className="p-1.5 text-brandMuted hover:text-red-700 border border-cardBorder rounded-[2px]"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add / Edit Address Form */}
                <form
                  onSubmit={handleSubmitAddress}
                  className="lg:col-span-5 bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-3.5"
                >
                  <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                    <h2 className="text-lg font-bold text-brandText">
                      {editingIdx !== null ? 'Edit Address' : 'Add New Address'}
                    </h2>
                    {editingIdx !== null && (
                      <button
                        type="button"
                        onClick={resetAddressForm}
                        className="text-xs text-accent font-semibold hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-brandMuted uppercase mb-1">
                      Label
                    </label>
                    <div className="flex gap-1.5 mb-2">
                      {['Home', 'Office', 'Studio'].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAddrLabel(preset)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-[2px] border ${
                            addrLabel === preset
                              ? 'bg-headerBg text-white border-headerBg'
                              : 'bg-pageBg text-brandText border-cardBorder'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Custom label (e.g. Parents Home)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      className="w-full p-2 border border-frameBorder text-xs rounded-[3px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-brandMuted uppercase mb-1">
                      Street / Apartment Address
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="House No., Street, Locality"
                      value={addrLine1}
                      onChange={(e) => setAddrLine1(e.target.value)}
                      className="w-full p-2 border border-frameBorder text-xs rounded-[3px]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-brandMuted uppercase mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        className="w-full p-2 border border-frameBorder text-xs rounded-[3px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-brandMuted uppercase mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        placeholder="State"
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="w-full p-2 border border-frameBorder text-xs rounded-[3px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-brandMuted uppercase mb-1">
                        PIN / Postal Code
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 221401"
                        value={addrPostal}
                        onChange={(e) => setAddrPostal(e.target.value)}
                        className="w-full p-2 border border-frameBorder text-xs rounded-[3px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-brandMuted uppercase mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        required
                        value={addrCountry}
                        onChange={(e) => setAddrCountry(e.target.value)}
                        className="w-full p-2 border border-frameBorder text-xs rounded-[3px]"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-brandText cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={addrDefault}
                      onChange={(e) => setAddrDefault(e.target.checked)}
                      className="accent-[#800D18]"
                    />
                    Set as default shipping address
                  </label>

                  <button
                    type="submit"
                    disabled={savingAddr}
                    className="btn-primary w-full text-xs py-2.5"
                  >
                    {savingAddr
                      ? 'Saving...'
                      : editingIdx !== null
                      ? 'Update Address'
                      : 'Save Address'}
                  </button>
                </form>
              </div>
            )}

            {/* PROFILE TAB */}
            {tab === 'profile' && (
              <AccountProfilePanel
                customer={customer}
                ordersCount={orders.length}
                customCount={customRequests.length}
                wishlistCount={wishlist.length}
                ordersRaw={orders}
                customRaw={customRequests}
                onRefreshCustomer={refreshCustomer}
                onAccountDeleted={async () => {
                  await logoutCustomer();
                  router.push('/');
                }}
              />
            )}
          </main>
        </div>
      </div>
      </div>

      {printingOrder && (
        <TaxInvoiceModal
          order={printingOrder}
          siteMedia={siteMedia}
          commerceConfig={commerceConfig}
          buyerFallbackName={customer.name}
          buyerFallbackEmail={customer.email}
          buyerFallbackPhone={customer.phone}
          buyerGstin={customer.gstin}
          onClose={() => setPrintingOrder(null)}
        />
      )}
    </div>
  );
}
