'use client';

import React, { useState } from 'react';
import { X, Upload, Plus } from 'lucide-react';
import { CATEGORIES, CategoryItem, ProductItem } from '@/data/catalog';

const CARPET_SIZES = ['5×7 ft', '6×9 ft', '8×10 ft', '9×12 ft', 'Runner (2.5×10 ft)'];

interface ProductEditorModalProps {
  product: ProductItem | null;
  categories?: CategoryItem[];
  onClose: () => void;
  onSaved: () => Promise<void>;
  onUploadImage: (file: File, setter: (url: string) => void, fieldKey: string) => Promise<void>;
  uploadingField: string | null;
}

const EMPTY_PRODUCT: ProductItem = {
  id: '',
  slug: '',
  title: '',
  vendor: 'Bhadohi Looms',
  category: 'Wool Carpet',
  categorySlug: 'wool-carpet',
  size: '8×10 ft',
  material: 'Wool',
  weave: 'Hand-Knotted',
  room: 'Living Room',
  price: 480,
  inStock: true,
  colors: ['Brown', 'Beige'],
  rating: 5,
  reviewCount: 0,
  soldLast24h: 0,
  viewingNow: 5,
  image: '',
  flatLayImage: '',
  macroImage: '',
  gallery: [],
  description: [''],
  isFeatured: false,
  isTrending: false,
};

export function ProductEditorModal({
  product,
  categories,
  onClose,
  onSaved,
  onUploadImage,
  uploadingField,
}: ProductEditorModalProps) {
  const categoryList = categories && categories.length > 0 ? categories : CATEGORIES;
  const isEdit = Boolean(product);
  const [form, setForm] = useState<ProductItem>(product ? { ...product } : { ...EMPTY_PRODUCT });
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  const [saving, setSaving] = useState(false);

  const discountPct =
    form.compareAtPrice && form.compareAtPrice > form.price
      ? Math.round(((form.compareAtPrice - form.price) / form.compareAtPrice) * 100)
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cat = categoryList.find((c) => c.slug === form.categorySlug);
      const url = isEdit ? `/api/admin/products/${form.id}` : '/api/admin/products';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          category: cat?.title || form.category,
          categorySlug: form.categorySlug,
          price: Number(form.price),
          compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
          discountPercent: discountPct || undefined,
          material: form.material || 'Wool',
          weave: form.weave || 'Hand-Knotted',
          room: form.room || 'Living Room',
          size: form.size || '8×10 ft',
          colors: form.colors,
          inStock: form.inStock,
          isFeatured: Boolean(form.isFeatured),
          isTrending: Boolean(form.isTrending),
          image: form.image || undefined,
          flatLayImage: form.flatLayImage || form.image || undefined,
          macroImage: form.macroImage || form.image || undefined,
          description: isEdit ? form.description : form.description[0] || '',
        }),
      });
      if (res.ok) {
        await onSaved();
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex justify-end"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl p-6 relative flex flex-col gap-5"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-brandMuted hover:text-brandText"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="border-b border-cardBorder pb-3">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-accent">
            {isEdit ? 'Update Inventory Item' : 'New Inventory Item'}
          </p>
          <h3 className="text-xl font-bold text-brandText mt-0.5">
            {isEdit ? 'Edit Product Details' : 'Add New Carpet'}
          </h3>
          <p className="text-[13px] text-brandMuted mt-0.5">
            Fill out the details below. Everything you configure here displays on the live website.
          </p>
        </div>

        {/* Basic Information */}
        <div className="border border-cardBorder rounded p-4 flex flex-col gap-3.5">
          <h4 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
            01. Basic Information
          </h4>
          <div>
            <label className="block text-[13px] font-semibold text-brandText mb-1.5">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full p-2.5 border border-frameBorder text-sm"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Category *
              </label>
              <select
                value={form.categorySlug}
                onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm bg-white"
              >
                {categoryList
                  .filter((c) => !c.parentSlug)
                  .map((mainCat) => (
                    <React.Fragment key={mainCat.slug}>
                      <option value={mainCat.slug}>{mainCat.title}</option>
                      {categoryList
                        .filter((sub) => sub.parentSlug === mainCat.slug)
                        .map((sub) => (
                          <option key={sub.slug} value={sub.slug}>
                            &nbsp;&nbsp;↳ {sub.title}
                          </option>
                        ))}
                    </React.Fragment>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Material
              </label>
              <select
                value={form.material || 'Wool'}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm bg-white"
              >
                <option>Wool</option>
                <option>Silk</option>
                <option>Silk &amp; Wool</option>
                <option>Jute &amp; Wool</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Weave
              </label>
              <select
                value={form.weave || 'Hand-Knotted'}
                onChange={(e) => setForm({ ...form, weave: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm bg-white"
              >
                <option>Hand-Knotted</option>
                <option>Hand-Tufted</option>
                <option>Flatweave</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Room
              </label>
              <select
                value={form.room || 'Living Room'}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm bg-white"
              >
                <option>Living Room</option>
                <option>Bedroom</option>
                <option>Office</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Original / MRP Price (₹) (Optional)
              </label>
              <input
                type="number"
                min={0}
                value={form.compareAtPrice || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
              {discountPct > 0 && (
                <span className="text-xs text-emerald-700 font-semibold mt-1 block">
                  Shoppers save {discountPct}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Product Colors */}
        <div className="border border-cardBorder rounded p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-cardBorder pb-2">
            <h4 className="text-sm font-bold text-brandText">
              02. Product Colors
            </h4>
            <span className="text-xs text-brandMuted">{form.colors.length} colors available</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.colors.map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1.5 bg-pageBg border border-cardBorder px-3 py-1.5 text-[13px] font-semibold"
              >
                {c}
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, colors: form.colors.filter((item) => item !== c) })
                  }
                  className="text-brandMuted hover:text-red-700"
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Color Name (e.g. Royal Blue)"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="flex-1 p-2.5 border border-frameBorder text-sm"
            />
            <button
              type="button"
              onClick={() => {
                const c = newColor.trim();
                if (c && !form.colors.includes(c)) {
                  setForm({ ...form, colors: [...form.colors, c] });
                  setNewColor('');
                }
              }}
              className="btn-dark py-2 px-4 text-xs sm:text-[13px]"
            >
              <Plus size={14} /> Add Color
            </button>
          </div>
        </div>

        {/* Default Size */}
        <div className="border border-cardBorder rounded p-4 flex flex-col gap-3">
          <h4 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
            03. Primary Display Size
          </h4>
          <div className="flex flex-wrap gap-2">
            {CARPET_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setForm({ ...form, size: sz })}
                className={`px-3 py-1.5 border text-[13px] ${
                  form.size === sz
                    ? 'bg-headerBg text-white border-headerBg font-semibold'
                    : 'bg-white border-frameBorder'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Custom size (e.g. 10×14 ft)"
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
              className="flex-1 p-2.5 border border-frameBorder text-sm"
            />
            <button
              type="button"
              onClick={() => {
                const s = newSize.trim();
                if (s) {
                  setForm({ ...form, size: s });
                  setNewSize('');
                }
              }}
              className="btn-outline py-2 px-4 text-xs sm:text-[13px]"
            >
              Set Size
            </button>
          </div>
        </div>

        {/* Showcase Photos */}
        <div className="border border-cardBorder rounded p-4 flex flex-col gap-3">
          <h4 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
            04. Product Showcase Photos
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                label: 'Main Room View',
                val: form.image,
                key: 'edit-main',
                setter: (url: string) => setForm((prev) => ({ ...prev, image: url })),
              },
              {
                label: 'Flat-Lay View',
                val: form.flatLayImage || '',
                key: 'edit-flat',
                setter: (url: string) => setForm((prev) => ({ ...prev, flatLayImage: url })),
              },
              {
                label: 'Macro Weave View',
                val: form.macroImage || '',
                key: 'edit-macro',
                setter: (url: string) => setForm((prev) => ({ ...prev, macroImage: url })),
              },
            ].map((up) => (
              <div key={up.key} className="border border-dashed border-frameBorder p-3 bg-pageBg flex flex-col gap-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{up.label}</span>
                  {uploadingField === up.key && <span className="text-accent">Uploading...</span>}
                </div>
                {up.val ? (
                  <div className="aspect-[4/3] w-full bg-white border border-cardBorder overflow-hidden">
                    <img
                      src={up.val}
                      alt={up.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full bg-white border border-cardBorder flex items-center justify-center text-xs text-brandMuted">
                    No image
                  </div>
                )}
                <label className="inline-flex items-center gap-1.5 text-[13px] text-accent cursor-pointer underline">
                  <Upload size={14} /> Upload from Device
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadImage(f, up.setter, up.key);
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Description & Stock */}
        <div className="border border-cardBorder rounded p-4 flex flex-col gap-3">
          <h4 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
            05. Description &amp; Availability
          </h4>
          <textarea
            rows={3}
            value={form.description[0] || ''}
            onChange={(e) => setForm({ ...form, description: [e.target.value] })}
            className="w-full p-2.5 border border-frameBorder text-sm"
          />
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
              />
              <span>In Stock &amp; Ready to Ship</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.isFeatured)}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Featured</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.isTrending)}
                onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
              />
              <span>Trending</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-outline py-2.5 px-5 text-[13px]">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary py-2.5 px-6 text-[13px]">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
