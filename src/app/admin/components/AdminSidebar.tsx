'use client';

import Link from 'next/link';
import {
  Package,
  ShoppingBag,
  Ruler,
  Users,
  Image as ImageIcon,
  FileText,
  Globe,
  Mail,
  Scissors,
  Ticket,
  Star,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-react';

export type AdminTab =
  | 'products'
  | 'orders'
  | 'custom'
  | 'coupons'
  | 'reviews'
  | 'taxonomy'
  | 'customers'
  | 'inquiries'
  | 'media'
  | 'blogs'
  | 'settings';

interface AdminSidebarProps {
  tab: AdminTab;
  setTab: (tab: AdminTab) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  productsCount: number;
  ordersCount: number;
  customCount?: number;
  couponsCount?: number;
  reviewsCount?: number;
  customersCount: number;
  inquiriesCount?: number;
  onLogout: () => void;
}

export function AdminSidebar({
  tab,
  setTab,
  mobileSidebarOpen,
  setMobileSidebarOpen,
  productsCount,
  ordersCount,
  customCount = 0,
  couponsCount = 0,
  reviewsCount = 0,
  customersCount,
  inquiriesCount = 0,
  onLogout,
}: AdminSidebarProps) {
  const commerceNav = [
    { key: 'products' as const, label: `Product Catalog (${productsCount})`, icon: <Package size={17} /> },
    { key: 'orders' as const, label: `Customer Orders (${ordersCount})`, icon: <ShoppingBag size={17} /> },
    { key: 'custom' as const, label: `Custom Quotes (${customCount})`, icon: <Scissors size={17} /> },
    { key: 'coupons' as const, label: `Promo Coupons (${couponsCount})`, icon: <Ticket size={17} /> },
    { key: 'reviews' as const, label: `Product Reviews (${reviewsCount})`, icon: <Star size={17} /> },
    { key: 'customers' as const, label: `Customers (${customersCount})`, icon: <Users size={17} /> },
    { key: 'inquiries' as const, label: `Inquiries (${inquiriesCount})`, icon: <Mail size={17} /> },
  ];

  const contentNav = [
    { key: 'taxonomy' as const, label: 'Categories, Tags & Policies', icon: <Ruler size={17} /> },
    { key: 'media' as const, label: 'Homepage Media CMS', icon: <ImageIcon size={17} /> },
    { key: 'blogs' as const, label: 'Blogs & Articles', icon: <FileText size={17} /> },
    { key: 'settings' as const, label: 'Languages & Currencies', icon: <Globe size={17} /> },
  ];

  const renderNavItem = (t: { key: AdminTab; label: string; icon: React.ReactNode }) => (
    <button
      key={t.key}
      type="button"
      onClick={() => {
        setTab(t.key);
        setMobileSidebarOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-[13px] font-medium text-left transition-colors ${
        tab === t.key ? 'bg-accent text-white font-semibold shadow-sm' : 'text-brandText hover:bg-pageBg'
      }`}
    >
      <span className="shrink-0">{t.icon}</span>
      <span className="truncate">{t.label}</span>
    </button>
  );

  return (
    <>
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-cardBorder bg-white text-brandText shadow-xl transition-transform duration-300 lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-cardBorder px-5 bg-pageBg/60">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-serif text-xl font-bold tracking-tight text-brandText">
              Bhadohi Looms
            </span>
            <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              ADMIN
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="rounded p-1 text-brandMuted hover:text-brandText lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 p-3.5 overflow-y-auto space-y-5">
          <div className="space-y-1">
            <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-brandMuted">
              Storefront &amp; Sales
            </div>
            {commerceNav.map(renderNavItem)}
          </div>

          <div className="space-y-1">
            <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-brandMuted">
              Content &amp; Settings
            </div>
            {contentNav.map(renderNavItem)}
          </div>

          <div className="border-t border-cardBorder pt-4 px-3 flex flex-col gap-2.5 text-[13px] font-medium text-brandMuted">
            <Link
              href="/"
              onClick={() => setMobileSidebarOpen(false)}
              className="inline-flex items-center gap-2 hover:text-accent"
            >
              <ExternalLink size={14} /> Preview Homepage
            </Link>
            <Link
              href="/collections/all"
              onClick={() => setMobileSidebarOpen(false)}
              className="inline-flex items-center gap-2 hover:text-accent"
            >
              <ExternalLink size={14} /> View Catalog
            </Link>
          </div>
        </div>

        <div className="border-t border-cardBorder p-4 flex items-center justify-between text-xs sm:text-[13px]">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Admin Active
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 text-brandMuted hover:text-brandText font-medium"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
