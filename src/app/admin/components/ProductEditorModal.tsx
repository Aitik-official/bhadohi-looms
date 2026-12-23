'use client';

import React, { useState } from 'react';
import { X, Upload, Plus } from 'lucide-react';
import { CATEGORIES, CategoryItem, ProductItem, SizeVariant } from '@/data/catalog';

const CARPET_SIZES = [
  '4×6 ft',
  '5×8 ft',
  '6×9 ft',
  '8×10 ft',
  '9×12 ft',
  '10×14 ft',
  '5×7 ft',
  '4 ft Dia',
  '5 ft Dia',
  'Runner (2.5×10 ft)',
];

const MATERIAL_OPTIONS = [
  'NZ Wool',
  'Wool',
  'Indian Wool',
  'NZ Wool & Silk',
  'Wool & Silk',
  'Silk & Wool',
  'Silk',
  'Wool & Jute',
  'Jute & Wool',
  'Jute',
  'Cotton',
];

const WEAVE_OPTIONS = [
  'Hand-Tufted',
  'Hand-Knotted',
  'Handwoven',
  'Handloom',
  'Flatweave',
];

const ROOM_OPTIONS = [
  'Living Room',
  'Bedroom',
  'Dining Room',
  'Hallway & Entryway',
  'Office',
];

interface ProductEditorModalProps {
  product: ProductItem | null;
  categories?: CategoryItem[];
  availableTags?: string[];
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
  category: 'Wool',
  categorySlug: 'wool-carpets',
  categorySlugs: ['wool-carpets'],
  tags: [],
  size: '4×6 ft',
  sizes: [],
  material: 'NZ Wool',
  weave: 'Hand-Tufted',
  room: 'Living Room',
  price: 20400,
  inStock: true,
  stockQty: 15,
  lowStockThreshold: 3,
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
  highlights: ['Customized', 'Easy Maintenance', 'Free Delivery'],
  isFeatured: false,
  isTrending: false,
};

export function ProductEditorModal({
  product,
  categories,
  availableTags = [],
  onClose,
  onSaved,
  onUploadImage,
  uploadingField,
}: ProductEditorModalProps) {
  const categoryList = categories && categories.length > 0 ? categories : CATEGORIES;
  const isEdit = Boolean(product);
  const [form, setForm] = useState<ProductItem>(
    product
      ? {
          ...product,
          categorySlugs:
            product.categorySlugs && product.categorySlugs.length > 0
              ? product.categorySlugs
              : [product.categorySlug],
          tags: product.tags || [],
          highlights: product.highlights || ['Customized', 'Easy Maintenance', 'Free Delivery'],
          sizes: product.sizes || [],
          stockQty: product.stockQty ?? 15,
          lowStockThreshold: product.lowStockThreshold ?? 3,
        }
      : { ...EMPTY_PRODUCT }
  );
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  const [newVariantLabel, setNewVariantLabel] = useState('');
  const [newVariantPrice, setNewVariantPrice] = useState('');
  const [newVariantCompare, setNewVariantCompare] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  const discountPct =
    form.compareAtPrice && form.compareAtPrice > form.price
      ? Math.round(((form.compareAtPrice - form.price) / form.compareAtPrice) * 100)
      : 0;

  const materialChoices = form.material && !MATERIAL_OPTIONS.includes(form.material)
    ? [form.material, ...MATERIAL_OPTIONS]
    : MATERIAL_OPTIONS;
  const weaveChoices = form.weave && !WEAVE_OPTIONS.includes(form.weave)
    ? [form.weave, ...WEAVE_OPTIONS]
    : WEAVE_OPTIONS;
  const roomChoices = form.room && !ROOM_OPTIONS.includes(form.room)
    ? [form.room, ...ROOM_OPTIONS]
    : ROOM_OPTIONS;

  const toggleCollection = (slug: string) => {
    const current = new Set(form.categorySlugs || [form.categorySlug]);
    if (current.has(slug)) {
      if (slug !== form.categorySlug) current.delete(slug);
    } else {
      current.add(slug);
    }
    setForm({ ...form, categorySlugs: Array.from(current) });
  };

  const toggleTag = (tag: string) => {
    const current = form.tags || [];
    if (current.includes(tag)) {
      setForm({ ...form, tags: current.filter((t) => t !== tag) });
    } else {
      setForm({ ...form, tags: [...current, tag] });
    }
  };

  const updateSizeVariant = (idx: number, patch: Partial<SizeVariant>) => {
    const next = [...(form.sizes || [])];
    next[idx] = { ...next[idx], ...patch };
    setForm({ ...form, sizes: next });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cat = categoryList.find((c) => c.slug === form.categorySlug);
      const url = isEdit ? `/api/admin/products/${form.id}` : '/api/admin/products';
      const method = isEdit ? 'PATCH' : 'POST';
      const mergedCategorySlugs = Array.from(
        new Set([form.categorySlug, ...(form.categorySlugs || [])].filter(Boolean))
      );
      const primaryImage = (form.image || '').trim();
      const flatImage = (form.flatLayImage || primaryImage).trim();
      const macroImg = (form.macroImage || primaryImage).trim();
      const mergedGallery = Array.from(
        new Set([primaryImage, flatImage, macroImg, ...(form.gallery || [])].filter(Boolean))
      );
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          vendor: form.vendor || 'Bhadohi Looms',
          category: cat?.title || form.category,
          categorySlug: form.categorySlug,
          categorySlugs: mergedCategorySlugs,
          tags: form.tags || [],
          price: Number(form.price),
          compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
          discountPercent: discountPct > 0 ? discountPct : null,
          material: form.material || 'Wool',
          weave: form.weave || 'Hand-Tufted',
          room: form.room || 'Living Room',
          psft: form.psft || '',
          texture: form.texture || '',
          pileThickness: form.pileThickness || '',
          careInstructions: form.careInstructions || '',
          shippingDetails: form.shippingDetails || '',
          additionalInfo: form.additionalInfo || '',
          highlights: form.highlights || [],
          size: form.size || '4×6 ft',
          sizes: (form.sizes || []).filter((s) => s.label && Number(s.price) > 0),
          colors: form.colors,
          inStock: form.inStock,
          stockQty: Math.max(0, Math.round(Number(form.stockQty ?? 15))),
          lowStockThreshold: Math.max(0, Math.round(Number(form.lowStockThreshold ?? 3))),
          isFeatured: Boolean(form.isFeatured),
          isTrending: Boolean(form.isTrending),
          ...(primaryImage ? { image: primaryImage } : {}),
          ...(flatImage ? { flatLayImage: flatImage } : {}),
          ...(macroImg ? { macroImage: macroImg } : {}),
          ...(mergedGallery.length > 0 ? { gallery: mergedGallery } : {}),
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
        className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl p-4 sm:p-6 relative flex flex-col gap-5"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-2 -mr-1 text-brandMuted hover:text-brandText rounded hover:bg-pageBg"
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
                Primary Category *
              </label>
              <select
                value={form.categorySlug}
                onChange={(e) => {
                  const nextSlug = e.target.value;
                  const nextSlugs = Array.from(
                    new Set([nextSlug, ...(form.categorySlugs || [])])
                  );
                  setForm({ ...form, categorySlug: nextSlug, categorySlugs: nextSlugs });
                }}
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
                value={form.material || 'NZ Wool'}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm bg-white"
              >
                {materialChoices.map((mat) => (
                  <option key={mat} value={mat}>
                    {mat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Weave
              </label>
              <select
                value={form.weave || 'Hand-Tufted'}
                onChange={(e) => setForm({ ...form, weave: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm bg-white"
              >
                {weaveChoices.map((wv) => (
                  <option key={wv} value={wv}>
                    {wv}
                  </option>
                ))}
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
                {roomChoices.map((rm) => (
                  <option key={rm} value={rm}>
                    {rm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Rate / Sq.Ft. (PSFT)
              </label>
              <input
                type="text"
                placeholder="e.g. Rs. 850.00"
                value={form.psft || ''}
                onChange={(e) => setForm({ ...form, psft: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Texture
              </label>
              <input
                type="text"
                placeholder="e.g. SOFT"
                value={form.texture || ''}
                onChange={(e) => setForm({ ...form, texture: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Pile Thickness
              </label>
              <input
                type="text"
                placeholder="e.g. 8/12MM"
                value={form.pileThickness || ''}
                onChange={(e) => setForm({ ...form, pileThickness: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Base Stored Price *
              </label>
              <input
                type="number"
                step="any"
                required
                min={1}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Compare At / MRP Price (Optional)
              </label>
              <input
                type="number"
                step="any"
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
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Stock Quantity
              </label>
              <input
                type="number"
                min={0}
                value={form.stockQty ?? 15}
                onChange={(e) => {
                  const qty = Math.max(0, Number(e.target.value) || 0);
                  setForm({ ...form, stockQty: qty, inStock: qty > 0 ? form.inStock : false });
                }}
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-brandText mb-1.5">
                Low Stock Alert Threshold
              </label>
              <input
                type="number"
                min={0}
                value={form.lowStockThreshold ?? 3}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full p-2.5 border border-frameBorder text-sm"
              />
            </div>
          </div>

          {/* Multi-Collection Assignment */}
          <div>
            <label className="block text-[13px] font-semibold text-brandText mb-1.5">
              Additional Collections ({(form.categorySlugs || []).length} selected)
            </label>
            <div className="max-h-36 overflow-y-auto border border-frameBorder p-2.5 bg-pageBg grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
              {categoryList
                .filter((c) => c.slug !== 'all')
                .map((cat) => {
                  const checked = (form.categorySlugs || [form.categorySlug]).includes(cat.slug);
                  return (
                    <label key={cat.slug} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={cat.slug === form.categorySlug}
                        onChange={() => toggleCollection(cat.slug)}
                      />
                      <span className={cat.slug === form.categorySlug ? 'font-bold text-accent' : ''}>
                        {cat.parentSlug ? `↳ ${cat.title}` : cat.title}
                      </span>
                    </label>
                  );
                })}
            </div>
          </div>

          {/* Product Tags */}
          <div>
            <label className="block text-[13px] font-semibold text-brandText mb-1.5">
              Product Tags ({(form.tags || []).length})
            </label>
            {availableTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {availableTags.map((tg) => {
                  const active = (form.tags || []).includes(tg);
                  return (
                    <button
                      key={tg}
                      type="button"
                      onClick={() => toggleTag(tg)}
                      className={`px-2.5 py-1 border text-xs ${
                        active
                          ? 'bg-headerBg text-white border-headerBg font-semibold'
                          : 'bg-white border-frameBorder text-brandText hover:border-accent'
                      }`}
                    >
                      {tg}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 mb-2">
              {(form.tags || [])
                .filter((t) => !availableTags.includes(t))
                .map((tg) => (
                  <span
                    key={tg}
                    className="inline-flex items-center gap-1 bg-pageBg border border-cardBorder px-2.5 py-1 text-xs font-semibold"
                  >
                    {tg}
                    <button
                      type="button"
                      onClick={() => toggleTag(tg)}
                      className="text-brandMuted hover:text-red-700"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add custom tag (e.g. Ombre, Premium Carpets)"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                className="flex-1 min-w-0 p-2 border border-frameBorder text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const t = newTagInput.trim();
                  if (t && !(form.tags || []).includes(t)) {
                    setForm({ ...form, tags: [...(form.tags || []), t] });
                    setNewTagInput('');
                  }
                }}
                className="btn-outline py-1.5 px-3 text-xs shrink-0"
              >
                <Plus size={13} /> Add Tag
              </button>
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
              className="flex-1 min-w-0 p-2.5 border border-frameBorder text-sm"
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
              className="btn-dark py-2 px-3 sm:px-4 text-xs sm:text-[13px] shrink-0"
            >
              <Plus size={14} /> Add Color
            </button>
          </div>
        </div>

        {/* Default Size & Per-Size Pricing */}
        <div className="border border-cardBorder rounded p-4 flex flex-col gap-3">
          <h4 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
            03. Primary Size &amp; Per-Size Pricing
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
              placeholder="Custom primary size (e.g. 10×14 ft)"
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
              className="flex-1 min-w-0 p-2.5 border border-frameBorder text-sm"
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
              className="btn-outline py-2 px-3 sm:px-4 text-xs sm:text-[13px] shrink-0"
            >
              Set Size
            </button>
          </div>

          {/* Per-Size Price Variants */}
          <div className="border-t border-cardBorder pt-3 mt-1">
            <p className="text-xs font-semibold text-brandText mb-2">
              Size Variants &amp; Prices ({(form.sizes || []).length})
            </p>
            {(form.sizes || []).length > 0 && (
              <div className="flex flex-col gap-2 mb-2.5">
                {(form.sizes || []).map((sv, idx) => (
                  <div key={`${sv.label}-${idx}`} className="grid grid-cols-2 sm:grid-cols-[1fr_110px_110px_28px] gap-2 items-center">
                    <input
                      type="text"
                      value={sv.label}
                      onChange={(e) => updateSizeVariant(idx, { label: e.target.value })}
                      className="col-span-2 sm:col-span-1 w-full min-w-0 p-1.5 border border-frameBorder text-xs"
                      placeholder="Size label"
                    />
                    <input
                      type="number"
                      step="any"
                      value={sv.price}
                      onChange={(e) => updateSizeVariant(idx, { price: Number(e.target.value) })}
                      className="w-full min-w-0 p-1.5 border border-frameBorder text-xs"
                      placeholder="Price"
                    />
                    <input
                      type="number"
                      step="any"
                      value={sv.compareAtPrice || ''}
                      onChange={(e) =>
                        updateSizeVariant(idx, {
                          compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full min-w-0 p-1.5 border border-frameBorder text-xs"
                      placeholder="MRP (opt)"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          sizes: (form.sizes || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-2 sm:col-span-1 text-xs text-brandMuted hover:text-red-700 flex items-center justify-end sm:justify-center py-1"
                      aria-label="Remove size variant"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-[1fr_100px_100px_auto] gap-2">
              <input
                type="text"
                placeholder="Size (e.g. 8×10 ft)"
                value={newVariantLabel}
                onChange={(e) => setNewVariantLabel(e.target.value)}
                className="col-span-2 sm:col-span-1 w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
              <input
                type="number"
                step="any"
                placeholder="Price"
                value={newVariantPrice}
                onChange={(e) => setNewVariantPrice(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
              <input
                type="number"
                step="any"
                placeholder="MRP"
                value={newVariantCompare}
                onChange={(e) => setNewVariantCompare(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const lbl = newVariantLabel.trim();
                  const pr = Number(newVariantPrice);
                  const cmp = Number(newVariantCompare);
                  if (lbl && Number.isFinite(pr) && pr > 0) {
                    setForm({
                      ...form,
                      sizes: [
                        ...(form.sizes || []),
                        {
                          label: lbl,
                          price: pr,
                          ...(Number.isFinite(cmp) && cmp > pr ? { compareAtPrice: cmp } : {}),
                        },
                      ],
                    });
                    setNewVariantLabel('');
                    setNewVariantPrice('');
                    setNewVariantCompare('');
                  }
                }}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                <Plus size={13} /> Add
              </button>
            </div>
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

        {/* Description, Care, Shipping, Additional Info & Stock */}
        <div className="border border-cardBorder rounded p-4 flex flex-col gap-3">
          <h4 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
            05. Description, Care, Shipping &amp; Availability
          </h4>
          <div>
            <label className="block text-xs font-semibold text-brandText mb-1">
              Product Description
            </label>
            <textarea
              rows={3}
              value={form.description[0] || ''}
              onChange={(e) => setForm({ ...form, description: [e.target.value] })}
              className="w-full p-2.5 border border-frameBorder text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brandText mb-1">
              Carpet Care &amp; Maintenance
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Vacuum gently once or twice weekly with a brush attachment. Blot spills with lukewarm water..."
              value={form.careInstructions || ''}
              onChange={(e) => setForm({ ...form, careInstructions: e.target.value })}
              className="w-full p-2.5 border border-frameBorder text-xs"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-brandText mb-1">
                Shipping Details
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Dispatched within 24-48 hours. Delivered insured in 4-6 business days..."
                value={form.shippingDetails || ''}
                onChange={(e) => setForm({ ...form, shippingDetails: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brandText mb-1">
                Additional Info (Manufacturer / Origin)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Country of Origin: India • Net Quantity: 1 N • Handcrafted in Bhadohi..."
                value={form.additionalInfo || ''}
                onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
                className="w-full p-2.5 border border-frameBorder text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-brandText mb-1.5">
              Feature Highlights Badges
            </label>
            <div className="flex flex-wrap gap-1.5">
              {['Customized', 'Easy Maintenance', 'Free Delivery', 'Handmade', 'Sustainable'].map((hl) => {
                const active = (form.highlights || []).includes(hl);
                return (
                  <button
                    key={hl}
                    type="button"
                    onClick={() => {
                      const curr = form.highlights || [];
                      setForm({
                        ...form,
                        highlights: active ? curr.filter((x) => x !== hl) : [...curr, hl],
                      });
                    }}
                    className={`px-2.5 py-1 border text-xs ${
                      active
                        ? 'bg-headerBg text-white border-headerBg font-semibold'
                        : 'bg-white border-frameBorder text-brandText'
                    }`}
                  >
                    {hl}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-sm pt-1">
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
