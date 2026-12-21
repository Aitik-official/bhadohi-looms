'use client';

import { Menu, Plus } from 'lucide-react';
import type { AdminTab } from './AdminSidebar';

interface AdminHeaderProps {
  tab: AdminTab;
  setMobileSidebarOpen: (open: boolean) => void;
  onOpenAddCarpet: () => void;
  onOpenAddBlog: () => void;
}

export function AdminHeader({
  tab,
  setMobileSidebarOpen,
  onOpenAddCarpet,
  onOpenAddBlog,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex min-h-[72px] py-2.5 items-center justify-between gap-2 sm:gap-3 border-b border-cardBorder bg-white/95 px-3 sm:px-6 lg:px-8 backdrop-blur">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="rounded border border-cardBorder p-2 text-brandText hover:bg-pageBg lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-brandText truncate">
            {tab === 'products' && 'Product Catalog & Merchandising'}
            {tab === 'orders' && 'Customer Orders'}
            {tab === 'custom' && 'Custom Size & Loom Quotes'}
            {tab === 'coupons' && 'Promo Codes & Coupons'}
            {tab === 'reviews' && 'Product Reviews Moderation'}
            {tab === 'taxonomy' && 'Categories, Tags & Store Policies'}
            {tab === 'customers' && 'Registered Customers'}
            {tab === 'inquiries' && 'Inquiries & Newsletter'}
            {tab === 'media' && 'Homepage Media CMS'}
            {tab === 'blogs' && 'Blogs & Articles'}
            {tab === 'settings' && 'Store Commerce, Languages & Currencies'}
          </h1>
          <p className="hidden md:block text-[13px] text-brandMuted truncate mt-0.5">
            {tab === 'products' && 'Manage carpets, showcase photos, pricing, and live inventory status.'}
            {tab === 'orders' && 'Review incoming orders, update fulfillment statuses, and print GST invoices.'}
            {tab === 'custom' && 'Review bespoke dimension requests, customer notes, and quote statuses.'}
            {tab === 'taxonomy' && 'Organize carpet categories, product badges, and store policy pages.'}
            {tab === 'customers' && 'View registered customer accounts, saved addresses, and activity.'}
            {tab === 'inquiries' && 'Review customer concierge messages and export newsletter subscribers.'}
            {tab === 'media' && 'Customize every homepage section visually from hero slides to footer.'}
            {tab === 'blogs' && 'Create, edit, and publish carpet guides and journal stories.'}
            {tab === 'settings' && 'Configure storefront translation languages and currency conversion rates.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>MongoDB Atlas</span>
        </div>
        {tab === 'products' && (
          <button
            type="button"
            onClick={onOpenAddCarpet}
            className="btn-primary py-2 px-4 text-xs sm:text-[13px]"
          >
            <Plus size={15} /> Add Carpet
          </button>
        )}
        {tab === 'blogs' && (
          <button
            type="button"
            onClick={onOpenAddBlog}
            className="btn-primary py-2 px-4 text-xs sm:text-[13px]"
          >
            <Plus size={15} /> Add Article
          </button>
        )}
      </div>
    </header>
  );
}
