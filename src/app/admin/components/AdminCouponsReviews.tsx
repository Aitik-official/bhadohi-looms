'use client';

import React, { useState } from 'react';
import { Check, MessageSquare, Plus, Search, Star, Tag, Trash2 } from 'lucide-react';
import { TablePagination } from './TablePagination';

export interface AdminCoupon {
  _id: string;
  code: string;
  type: 'percent' | 'flat_inr';
  value: number;
  minSubtotalInr: number;
  maxUses?: number | null;
  usedCount: number;
  expiresAt?: string | null;
  isActive: boolean;
  description?: string;
}

export interface AdminReview {
  _id: string;
  productId: string;
  authorName: string;
  rating: number;
  headline?: string;
  comment: string;
  status?: 'approved' | 'pending' | 'hidden';
  adminReply?: string;
  createdAt: string;
}

export function AdminCouponsTab({
  coupons,
  onReload,
}: {
  coupons: AdminCoupon[];
  onReload: () => Promise<void>;
}) {
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'flat_inr'>('percent');
  const [value, setValue] = useState('15');
  const [minSubtotalInr, setMinSubtotalInr] = useState('0');
  const [maxUses, setMaxUses] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          type,
          value: Number(value),
          minSubtotalInr: Number(minSubtotalInr) || 0,
          maxUses: maxUses ? Number(maxUses) : null,
          expiresAt: expiresAt || null,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || 'Failed to create coupon');
      } else {
        setCode('');
        setDescription('');
        setMaxUses('');
        setExpiresAt('');
        setMsg(`Created promo code ${data.coupon.code}`);
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white border border-cardBorder p-4 sm:p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Total Coupons</span>
          <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">{coupons.length}</strong>
        </div>
        <div className="bg-white border border-cardBorder p-4 sm:p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Active Codes</span>
          <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-emerald-700">
            {coupons.filter((c) => c.isActive).length}
          </strong>
        </div>
        <div className="bg-white border border-cardBorder p-4 sm:p-5 col-span-2 md:col-span-1">
          <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Total Redemptions</span>
          <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-accent">
            {coupons.reduce((s, c) => s + (c.usedCount || 0), 0)}
          </strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-white border border-cardBorder p-5 space-y-3"
        >
          <h2 className="text-base font-bold flex items-center gap-2 border-b border-cardBorder pb-2.5">
            <Tag size={16} className="text-accent" /> Create Promo Coupon
          </h2>
          {msg && (
            <p className="text-xs bg-pageBg border border-cardBorder px-3 py-2 text-brandText">
              {msg}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                Code *
              </label>
              <input
                type="text"
                required
                placeholder="FESTIVE15"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                Discount Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'percent' | 'flat_inr')}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs bg-white"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat_inr">Flat Amount (INR ₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                Value ({type === 'percent' ? '%' : '₹'}) *
              </label>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                Min Bag (INR ₹)
              </label>
              <input
                type="number"
                min="0"
                value={minSubtotalInr}
                onChange={(e) => setMinSubtotalInr(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                Max Uses (opt)
              </label>
              <input
                type="number"
                min="1"
                placeholder="Unlimited"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
                Expires On (opt)
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
              Note / Offer Label
            </label>
            <input
              type="text"
              placeholder="e.g. 15% off Festive Collection"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-w-0 p-2 border border-frameBorder text-xs"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-2 text-xs">
            <Plus size={14} /> {saving ? 'Saving...' : 'Create Coupon'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-cardBorder">
          <div className="p-4 border-b border-cardBorder flex items-center justify-between">
            <h2 className="text-base font-bold">Configured Promo Coupons</h2>
            <span className="text-xs text-brandMuted">{coupons.length} total</span>
          </div>
          {coupons.length === 0 ? (
            <p className="p-6 text-xs text-brandMuted">No promo coupons created yet.</p>
          ) : (
            <div className="divide-y divide-[#f0ece6]">
              {coupons
                .slice((page - 1) * pageSize, page * pageSize)
                .map((c) => (
                <div
                  key={c._id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="font-mono text-sm text-brandText">{c.code}</strong>
                      <span className="bg-pageBg border border-cardBorder px-2 py-0.5 font-semibold text-accent">
                        {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                          c.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        {c.isActive ? 'ACTIVE' : 'PAUSED'}
                      </span>
                    </div>
                    {c.description && <p className="text-brandMuted">{c.description}</p>}
                    <p className="text-[11px] text-brandMuted">
                      Used: <strong className="text-brandText">{c.usedCount || 0}</strong>
                      {c.maxUses ? ` / ${c.maxUses}` : ''}
                      {c.minSubtotalInr > 0 ? ` · Min ₹${c.minSubtotalInr.toLocaleString('en-IN')}` : ''}
                      {c.expiresAt ? ` · Expires ${new Date(c.expiresAt).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch('/api/coupons', {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ id: c._id, isActive: !c.isActive }),
                        });
                        await onReload();
                      }}
                      className="btn-outline py-1 px-3 text-[11px]"
                    >
                      {c.isActive ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/coupons?id=${encodeURIComponent(c._id)}`, {
                          method: 'DELETE',
                        });
                        await onReload();
                      }}
                      className="p-1.5 text-brandMuted hover:text-red-700"
                      title="Delete coupon"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <TablePagination
            total={coupons.length}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </div>
    </div>
  );
}

export function AdminReviewsTab({
  reviews,
  productTitleById,
  onReload,
}: {
  reviews: AdminReview[];
  productTitleById: Map<string, string>;
  onReload: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = reviews.filter((r) => {
    const st = r.status || 'approved';
    if (statusFilter !== 'all' && st !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const pTitle = (productTitleById.get(r.productId) || '').toLowerCase();
    return (
      r.authorName.toLowerCase().includes(q) ||
      r.comment.toLowerCase().includes(q) ||
      (r.headline || '').toLowerCase().includes(q) ||
      pTitle.includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white border border-cardBorder p-4 sm:p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Total Reviews</span>
          <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">{reviews.length}</strong>
        </div>
        <div className="bg-white border border-cardBorder p-4 sm:p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Published</span>
          <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-emerald-700">
            {reviews.filter((r) => (r.status || 'approved') === 'approved').length}
          </strong>
        </div>
        <div className="bg-white border border-cardBorder p-4 sm:p-5 col-span-2 md:col-span-1">
          <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Pending / Hidden</span>
          <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-amber-700">
            {reviews.filter((r) => r.status === 'pending' || r.status === 'hidden').length}
          </strong>
        </div>
      </div>

      <div className="bg-white border border-cardBorder">
        <div className="p-4 border-b border-cardBorder flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 border border-frameBorder px-2.5 py-1.5 w-full sm:w-80">
            <Search size={14} className="text-brandMuted shrink-0" />
            <input
              type="text"
              placeholder="Search reviewer, carpet, comment..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="text-xs outline-none flex-1 min-w-0"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="p-2 border border-frameBorder text-xs bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="approved">approved</option>
            <option value="pending">pending</option>
            <option value="hidden">hidden</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-brandMuted space-y-1.5">
            <MessageSquare size={22} className="mx-auto text-brandMuted/70" />
            <p>No product reviews found.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#f0ece6]">
            {filtered
              .slice((page - 1) * pageSize, page * pageSize)
              .map((r) => {
              const st = r.status || 'approved';
              const draft = replyDrafts[r._id] ?? r.adminReply ?? '';
              return (
                <div key={r._id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="text-sm text-brandText">{r.authorName}</strong>
                        <span className="inline-flex gap-0.5">
                          {[...Array(r.rating)].map((_, i) => (
                            <Star key={i} size={12} fill="#800D18" color="#800D18" />
                          ))}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-pageBg border border-cardBorder">
                          {productTitleById.get(r.productId) || r.productId}
                        </span>
                        <span className="text-[11px] text-brandMuted">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {r.headline && <p className="font-semibold text-brandText">{r.headline}</p>}
                      <p className="text-brandMuted leading-relaxed">{r.comment}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={st}
                        onChange={async (e) => {
                          await fetch('/api/reviews', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: r._id, status: e.target.value }),
                          });
                          await onReload();
                        }}
                        className="border border-frameBorder bg-white px-2 py-1 text-xs"
                      >
                        <option value="approved">approved</option>
                        <option value="pending">pending</option>
                        <option value="hidden">hidden</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/reviews?id=${encodeURIComponent(r._id)}`, {
                            method: 'DELETE',
                          });
                          await onReload();
                        }}
                        className="p-1 text-brandMuted hover:text-red-700"
                        title="Delete review"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center pt-1">
                    <input
                      type="text"
                      placeholder="Write official Bhadohi Looms reply..."
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [r._id]: e.target.value }))
                      }
                      className="flex-1 min-w-[200px] p-1.5 border border-frameBorder text-xs bg-pageBg/40"
                    />
                    <button
                      type="button"
                      disabled={savingId === r._id}
                      onClick={async () => {
                        setSavingId(r._id);
                        await fetch('/api/reviews', {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ id: r._id, adminReply: draft }),
                        });
                        setSavingId(null);
                        await onReload();
                      }}
                      className="btn-outline py-1 px-3 text-[11px] shrink-0"
                    >
                      <Check size={12} /> {savingId === r._id ? 'Saving...' : 'Save Reply'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <TablePagination
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
}
