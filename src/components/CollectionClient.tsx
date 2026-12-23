'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, ChevronRight, Grid, LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { CategoryItem, ProductItem, ASSETS } from '@/data/catalog';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

interface Props {
  slug: string;
  categories: CategoryItem[];
  products: ProductItem[];
}

const COLOR_SWATCHES = [
  { name: 'Brown', hex: '#6D5140' },
  { name: 'Beige', hex: '#E9DCC5' },
  { name: 'Black', hex: '#1A1A1A' },
];

const SIZE_OPTIONS = [
  '4×6 ft',
  '5×8 ft',
  '6×9 ft',
  '8×10 ft',
  '9×12 ft',
  '10×14 ft',
  '5×7 ft',
  '4×4 ft',
  '5×5 ft',
  '6×6 ft',
  '8×8 ft',
  '4 ft Dia',
  '5 ft Dia',
  'Runner (2.5×10 ft)',
];
const MATERIAL_OPTIONS = ['NZ Wool', 'Wool', 'Silk', 'Wool & Silk', 'Jute', 'Wool & Jute'];
const WEAVE_OPTIONS = ['Hand-Tufted', 'Hand-Knotted', 'Handwoven', 'Handloom', 'Flatweave'];
const ROOM_OPTIONS = ['Living Room', 'Bedroom', 'Dining Room', 'Hallway & Entryway', 'Office'];

const COLLECTION_SUMMARIES: Record<string, string> = {
  all: 'Explore our complete Bhadohi-loomed collection across hand-knotted heirlooms, plush New Zealand wool tufted carpets, and organic jute flatweaves.',
  'hand-knotted-carpets': 'Heirloom single-knot carpets woven strand by strand on vertical looms for lifelong durability and intricate patina.',
  'hand-tufted-carpets': 'Plush, dense New Zealand & Indian wool pile backed with organic canvas—ideal comfort underfoot for living rooms and bedrooms.',
  'hand-woven-carpets': 'Reversible low-profile flatweaves built for dining chairs, coastal warmth, and easy everyday care.',
  'handloom-carpets': 'Shuttle-loomed solid and subtle tonal textures tailored to calm contemporary interiors.',
  'wool-carpets': 'Naturally stain-resistant virgin wool carpets that insulate acoustics and bounce back cleanly beneath furniture.',
  'silk-carpets': 'Hand-spun mulberry & bamboo silk highlights prized for shifting directional sheen in formal salons.',
  'jute-carpets': 'Braided & handwoven natural plant fibers bringing grounded organic warmth to lounges and studies.',
  'living-room-carpets': 'Statement weaves proportioned cleanly for 3-seat sofas, sectionals, and coffee table groupings.',
  'bedroom-carpets': 'Soft-step wool and silk blends scaled to extend comfortably beneath Queen and King beds.',
  'dining-room-carpets': 'Tight-weave carpets designed for smooth chair pull-out clearance and low-fuss maintenance.',
  'hallway-entryway-carpets': 'Durable runners and entry pieces framed cleanly with 4–6 inches of visible corridor floor.',
};

export const CollectionClient: React.FC<Props> = ({ slug, categories, products }) => {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialSize = searchParams.get('size');
  const { formatPrice, currency, currencies, t } = useStore();
  const activeRate = currencies.find((c) => c.code === currency)?.rateFromUsd || 1;

  const [searchText, setSearchText] = useState(initialQuery);
  const [inStockOnly, setInStockOnly] = useState<boolean | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(initialSize);
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
  const [selectedWeave, setSelectedWeave] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const highestPrice = useMemo(() => {
    const maxFound = products.reduce((m, p) => Math.max(m, p.price || 0), 0);
    return Math.max(999, Math.ceil(maxFound));
  }, [products]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const effectiveMaxPrice = maxPrice === null ? highestPrice : Math.min(maxPrice, highestPrice);
  const displayHighestPrice = Math.ceil(highestPrice * activeRate);
  const displayMinPrice = Math.round(minPrice * activeRate);
  const displayMaxPrice = Math.round(effectiveMaxPrice * activeRate);
  const [sortBy, setSortBy] = useState<'az' | 'za' | 'price-asc' | 'price-desc'>('az');
  const [cols, setCols] = useState<2 | 3 | 4 | 'list'>(4);
  const [page, setPage] = useState(1);
  const [availOpen, setAvailOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeFilterCount =
    (inStockOnly !== null ? 1 : 0) +
    (selectedColor ? 1 : 0) +
    (selectedSize ? 1 : 0) +
    (selectedMaterial ? 1 : 0) +
    (selectedWeave ? 1 : 0) +
    (selectedRoom ? 1 : 0) +
    (selectedTag ? 1 : 0) +
    (minPrice > 0 || maxPrice !== null ? 1 : 0);

  const activeCategory = categories.find((c) => c.slug === slug);

  const filtered = useMemo(() => {
    let list = [...products];
    if (slug && slug !== 'all') {
      const childSlugs = categories
        .filter((c) => c.parentSlug === slug)
        .map((c) => c.slug);
      list = list.filter((p) => {
        const allSlugs = [p.categorySlug, ...(p.categorySlugs || [])];
        return (
          allSlugs.includes(slug) ||
          allSlugs.some((s) => childSlugs.includes(s))
        );
      });
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.vendor.toLowerCase().includes(q) ||
          (p.material || '').toLowerCase().includes(q) ||
          (p.weave || '').toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    if (inStockOnly === true) list = list.filter((p) => p.inStock);
    if (inStockOnly === false) list = list.filter((p) => !p.inStock);
    if (selectedColor) list = list.filter((p) => p.colors.includes(selectedColor));
    if (selectedSize) {
      const normSz = selectedSize.toLowerCase().replace(/\s+/g, '');
      list = list.filter(
        (p) =>
          p.size.toLowerCase().replace(/\s+/g, '').includes(normSz) ||
          (p.sizes || []).some((s) => s.label.toLowerCase().replace(/\s+/g, '') === normSz)
      );
    }
    if (selectedMaterial) {
      const mLow = selectedMaterial.toLowerCase();
      list = list.filter((p) => {
        const pm = (p.material || 'Wool').toLowerCase();
        if (mLow === 'wool') return pm.includes('wool');
        if (mLow === 'silk') return pm.includes('silk');
        if (mLow === 'jute') return pm.includes('jute');
        if (mLow === 'wool & silk') return pm.includes('wool') && pm.includes('silk');
        if (mLow === 'wool & jute') return pm.includes('wool') && pm.includes('jute');
        return pm === mLow;
      });
    }
    if (selectedWeave) {
      const wLow = selectedWeave.toLowerCase().replace(/[-\s]/g, '');
      list = list.filter(
        (p) => (p.weave || 'Hand-Knotted').toLowerCase().replace(/[-\s]/g, '') === wLow
      );
    }
    if (selectedRoom) {
      list = list.filter((p) => (p.room || 'Living Room').toLowerCase() === selectedRoom.toLowerCase());
    }
    if (selectedTag) {
      const tLow = selectedTag.toLowerCase();
      list = list.filter((p) => (p.tags || []).some((t) => t.toLowerCase() === tLow));
    }

    list = list.filter((p) => p.price >= minPrice && p.price <= effectiveMaxPrice);

    if (sortBy === 'az') list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'za') list.sort((a, b) => b.title.localeCompare(a.title));
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);

    return list;
  }, [
    products,
    categories,
    slug,
    searchText,
    inStockOnly,
    selectedColor,
    selectedSize,
    selectedMaterial,
    selectedWeave,
    selectedRoom,
    selectedTag,
    minPrice,
    effectiveMaxPrice,
    sortBy,
  ]);

  const clearAll = () => {
    setSearchText('');
    setInStockOnly(null);
    setSelectedColor(null);
    setSelectedSize(null);
    setSelectedMaterial(null);
    setSelectedWeave(null);
    setSelectedRoom(null);
    setSelectedTag(null);
    setMinPrice(0);
    setMaxPrice(null);
    setPage(1);
  };

  const perPage = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const fallbackAlternatives = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            Number(Boolean(b.isTrending || b.isFeatured)) -
            Number(Boolean(a.isTrending || a.isFeatured))
        )
        .slice(0, 4),
    [products]
  );

  const collectionSubtitle =
    activeCategory?.description?.trim() ||
    COLLECTION_SUMMARIES[slug] ||
    'Handcrafted carpets woven in Bhadohi across multiple standard dimensions, materials, and color palettes.';

  return (
    <div>
      <div className="bg-geometric-pattern py-3.5 md:py-4 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6 space-y-0.5">
          <span className="inline-block text-[10px] uppercase tracking-[0.18em] font-bold text-accent">
            Bhadohi Looms Collection
          </span>
          <h1 className="text-xl sm:text-2xl md:text-[28px] font-bold text-brandText leading-tight">
            {activeCategory ? activeCategory.title : slug === 'all' ? t('allCarpets') : 'Carpets Collection'}
          </h1>
          <p className="text-xs text-brandMuted max-w-xl mx-auto line-clamp-1 sm:line-clamp-2">
            {collectionSubtitle}
          </p>
          <div className="pt-0.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-semibold">
            <Link href="/pages/size-guide" className="text-accent hover:underline">
              Need sizing help? Room Size Guide &rarr;
            </Link>
            <Link href="/pages/custom-carpets" className="text-brandText hover:text-accent hover:underline">
              Request Custom Dimensions &rarr;
            </Link>
          </div>
        </div>
      </div>
      <div className="fringe-divider" />

      {/* Main 2-Column Layout */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-5 md:py-8 pb-12 grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 lg:gap-8 items-start">
        <aside className="hidden lg:flex flex-col gap-5 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:pr-2">
          <div className="flex">
            <input
              type="text"
              placeholder="Search here..."
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
              className="flex-1 px-3 py-2.5 border border-frameBorder bg-white text-[13px] outline-none"
            />
            <button
              type="button"
              aria-label="Search"
              className="bg-accent text-white w-10 flex items-center justify-center"
            >
              <Search size={16} />
            </button>
          </div>

          {/* Categories */}
          <div className="border-b border-cardBorder pb-4">
            <h3 className="text-[15px] font-bold mb-2.5">{t('productCategories')}</h3>
            <ul className="flex flex-col gap-1.5 text-[13px]">
              <li>
                <Link
                  href="/collections/all"
                  className={slug === 'all' ? 'text-accent font-bold' : 'text-brandMuted hover:text-accent'}
                >
                  {t('allCarpets')} ({products.length})
                </Link>
              </li>
              {categories
                .filter((c) => !c.parentSlug)
                .map((c) => {
                  const subCats = categories.filter((sub) => sub.parentSlug === c.slug);
                  return (
                    <li key={c.id}>
                      <Link
                        href={`/collections/${c.slug}`}
                        className={
                          slug === c.slug
                            ? 'text-accent font-bold'
                            : 'text-brandMuted hover:text-accent'
                        }
                      >
                        {c.title} (
                        {(() => {
                          const live = products.filter((p) => {
                            const allSlugs = [p.categorySlug, ...(p.categorySlugs || [])];
                            const childSl = subCats.map((sc) => sc.slug);
                            return allSlugs.includes(c.slug) || allSlugs.some((s) => childSl.includes(s));
                          }).length;
                          return live || c.count;
                        })()}
                        )
                      </Link>
                      {subCats.length > 0 && (
                        <ul className="mt-1 pl-3.5 flex flex-col gap-1 border-l border-cardBorder">
                          {subCats.map((sub) => {
                            const subLive = products.filter((p) =>
                              [p.categorySlug, ...(p.categorySlugs || [])].includes(sub.slug)
                            ).length;
                            return (
                              <li key={sub.id}>
                                <Link
                                  href={`/collections/${sub.slug}`}
                                  className={`text-xs ${
                                    slug === sub.slug
                                      ? 'text-accent font-bold'
                                      : 'text-brandMuted hover:text-accent'
                                  }`}
                                >
                                  {sub.title} ({subLive || sub.count})
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>

          {/* Color Swatches */}
          <div className="border-b border-cardBorder pb-4">
            <h3 className="text-[15px] font-bold mb-2.5">Color</h3>
            <div className="flex gap-2.5 flex-wrap">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.name}
                  type="button"
                  onClick={() => {
                    setSelectedColor(selectedColor === sw.name ? null : sw.name);
                    setPage(1);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 border text-xs ${
                    selectedColor === sw.name
                      ? 'border-accent bg-pageBg font-bold'
                      : 'border-frameBorder bg-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span>{sw.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Filter */}
          <div className="border-b border-cardBorder pb-4">
            <h3 className="text-[15px] font-bold mb-2.5">Carpet Size</h3>
            <div className="flex gap-1.5 flex-wrap">
              {SIZE_OPTIONS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    setSelectedSize(selectedSize === sz ? null : sz);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 border text-xs ${
                    selectedSize === sz
                      ? 'bg-headerBg text-white border-headerBg'
                      : 'bg-white border-frameBorder'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Material & Weave */}
          <div className="border-b border-cardBorder pb-4">
            <h3 className="text-[15px] font-bold mb-2.5">Material &amp; Weave</h3>
            <div className="flex flex-col gap-1.5 text-[13px]">
              {MATERIAL_OPTIONS.map((mat) => (
                <label key={mat} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedMaterial === mat}
                    onChange={() => setSelectedMaterial(selectedMaterial === mat ? null : mat)}
                  />
                  <span>{mat}</span>
                </label>
              ))}
              <div className="h-1" />
              {WEAVE_OPTIONS.map((wv) => (
                <label key={wv} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedWeave === wv}
                    onChange={() => setSelectedWeave(selectedWeave === wv ? null : wv)}
                  />
                  <span>{wv}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Room Filter */}
          <div className="border-b border-cardBorder pb-4">
            <h3 className="text-[15px] font-bold mb-2.5">Shop by Room</h3>
            <div className="flex gap-1.5 flex-wrap">
              {ROOM_OPTIONS.map((rm) => (
                <button
                  key={rm}
                  type="button"
                  onClick={() => {
                    setSelectedRoom(selectedRoom === rm ? null : rm);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 border text-xs ${
                    selectedRoom === rm
                      ? 'bg-accent text-white border-accent'
                      : 'bg-white border-frameBorder'
                  }`}
                >
                  {rm}
                </button>
              ))}
            </div>
          </div>

          {/* Tags Filter (dynamically populated from product tags) */}
          {(() => {
            const tagCounts = new Map<string, number>();
            for (const p of products) {
              for (const t of p.tags || []) {
                const clean = t.trim();
                if (clean) tagCounts.set(clean, (tagCounts.get(clean) || 0) + 1);
              }
            }
            const topTags = Array.from(tagCounts.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 16)
              .map(([t]) => t);
            if (topTags.length === 0) return null;
            return (
              <div className="border-b border-cardBorder pb-4">
                <h3 className="text-[15px] font-bold mb-2.5">Tags &amp; Style</h3>
                <div className="flex gap-1.5 flex-wrap">
                  {topTags.map((tg) => (
                    <button
                      key={tg}
                      type="button"
                      onClick={() => {
                        setSelectedTag(selectedTag === tg ? null : tg);
                        setPage(1);
                      }}
                      className={`px-2.5 py-1 border text-xs ${
                        selectedTag === tg
                          ? 'bg-headerBg text-white border-headerBg'
                          : 'bg-white border-frameBorder'
                      }`}
                    >
                      {tg}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Availability */}
          <div className="border-b border-cardBorder pb-4">
            <button
              type="button"
              onClick={() => setAvailOpen(!availOpen)}
              className="w-full flex justify-between items-center text-[15px] font-bold pb-2"
            >
              <span>Availability</span>
              <ChevronDown size={15} />
            </button>
            {availOpen && (
              <div className="flex flex-col gap-2 text-[13px]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly === true}
                    onChange={() => setInStockOnly(inStockOnly === true ? null : true)}
                  />
                  <span>In Stock ({products.filter((p) => p.inStock).length})</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly === false}
                    onChange={() => setInStockOnly(inStockOnly === false ? null : false)}
                  />
                  <span>Out Of Stock ({products.filter((p) => !p.inStock).length})</span>
                </label>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="border-b border-cardBorder pb-4">
            <button
              type="button"
              onClick={() => setPriceOpen(!priceOpen)}
              className="w-full flex justify-between items-center text-[15px] font-bold pb-2"
            >
              <span>Price</span>
              <ChevronDown size={15} />
            </button>
            {priceOpen && (
              <div className="flex flex-col gap-2.5">
                <p className="text-xs text-brandMuted">The highest price is {formatPrice(highestPrice)}</p>
                <input
                  type="range"
                  min={0}
                  max={displayHighestPrice}
                  value={displayMaxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value) / activeRate);
                    setPage(1);
                  }}
                  className="w-full accent-accent"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-brandMuted mb-1">From ({currency})</label>
                    <input
                      type="number"
                      min={0}
                      max={displayMaxPrice}
                      value={displayMinPrice}
                      onChange={(e) => {
                        setMinPrice((Number(e.target.value) || 0) / activeRate);
                        setPage(1);
                      }}
                      className="w-full p-1.5 border border-frameBorder bg-white text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-brandMuted mb-1">To ({currency})</label>
                    <input
                      type="number"
                      min={displayMinPrice}
                      max={displayHighestPrice}
                      value={displayMaxPrice}
                      onChange={(e) => {
                        const raw = Number(e.target.value);
                        setMaxPrice(Number.isFinite(raw) && raw > 0 ? raw / activeRate : highestPrice);
                        setPage(1);
                      }}
                      className="w-full p-1.5 border border-frameBorder bg-white text-[13px]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button type="button" onClick={clearAll} className="btn-outline w-full text-xs py-2">
            Reset All Filters
          </button>
        </aside>

        {/* Right Grid */}
        <div className="min-w-0">
          {/* Mobile Search & Filter Trigger */}
          <div className="flex lg:hidden gap-2 mb-4">
            <div className="flex flex-1 min-w-0">
              <input
                type="text"
                placeholder="Search carpets, material, weave..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setPage(1);
                }}
                className="flex-1 min-w-0 px-3 py-2 border border-frameBorder bg-white text-xs outline-none"
              />
              <button
                type="button"
                aria-label="Search"
                className="bg-accent text-white w-9 flex items-center justify-center shrink-0"
              >
                <Search size={15} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-frameBorder text-xs font-bold text-brandText shrink-0"
            >
              <SlidersHorizontal size={14} className="text-accent" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>
          </div>

          <div className="flex justify-between items-center pb-4 mb-4 border-b border-cardBorder flex-wrap gap-3">
            <span className="text-[13px] font-semibold text-brandMuted">
              {filtered.length} products
            </span>

            <div className="flex items-center gap-2.5 sm:gap-4 flex-wrap">
              <div className="flex gap-1.5">
                {[
                  { key: 'list' as const, icon: <List size={16} />, mobile: true },
                  { key: 2 as const, icon: <Grid size={16} />, mobile: true },
                  { key: 3 as const, icon: <LayoutGrid size={16} />, mobile: false },
                  { key: 4 as const, icon: <span className="text-xs font-bold">4</span>, mobile: false },
                ].map((v) => (
                  <button
                    key={String(v.key)}
                    type="button"
                    onClick={() => setCols(v.key)}
                    className={`w-8 h-8 border items-center justify-center ${
                      v.mobile ? 'flex' : 'hidden md:flex'
                    } ${
                      cols === v.key
                        ? 'bg-headerBg text-white border-headerBg'
                        : 'bg-white border-cardBorder'
                    }`}
                  >
                    {v.icon}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs sm:text-[13px]">
                <label htmlFor="sortSelect" className="hidden sm:inline">{t('sortBy')}</label>
                <select
                  id="sortSelect"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-2.5 sm:px-3 py-1.5 border border-frameBorder bg-white text-xs sm:text-[13px]"
                >
                  <option value="az">Alphabetically, A-Z</option>
                  <option value="za">Alphabetically, Z-A</option>
                  <option value="price-asc">Price, low to high</option>
                  <option value="price-desc">Price, high to low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Filter Pills */}
          {(selectedColor || selectedSize || selectedMaterial || selectedWeave || selectedRoom || selectedTag) && (
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                selectedColor && { label: `Color: ${selectedColor}`, clear: () => setSelectedColor(null) },
                selectedSize && { label: `Size: ${selectedSize}`, clear: () => setSelectedSize(null) },
                selectedMaterial && {
                  label: `Material: ${selectedMaterial}`,
                  clear: () => setSelectedMaterial(null),
                },
                selectedWeave && { label: `Weave: ${selectedWeave}`, clear: () => setSelectedWeave(null) },
                selectedRoom && { label: `Room: ${selectedRoom}`, clear: () => setSelectedRoom(null) },
                selectedTag && { label: `Tag: ${selectedTag}`, clear: () => setSelectedTag(null) },
              ]
                .filter((p): p is { label: string; clear: () => void } => Boolean(p))
                .map((pill) => (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={pill.clear}
                    className="inline-flex items-center gap-1.5 bg-white border border-accent text-accent px-2.5 py-1 text-xs font-semibold"
                  >
                    {pill.label} <X size={12} />
                  </button>
                ))}
            </div>
          )}

          {paginated.length === 0 ? (
            <div className="space-y-8">
              <div className="text-center py-10 px-6 bg-white border border-cardBorder rounded-[4px] flex flex-col items-center gap-3">
                <h2 className="text-xl font-bold text-brandText">
                  No Carpets Match Your Current Selection
                </h2>
                <p className="text-xs sm:text-sm text-brandMuted max-w-md">
                  Try clearing one or more active filters, browse our full catalog, or commission an
                  exact custom weave &amp; dimension directly from our Bhadohi looms.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  <button type="button" className="btn-primary text-xs px-5 py-2.5" onClick={clearAll}>
                    {t('clearAll')}
                  </button>
                  <Link href="/collections/all" className="btn-outline text-xs px-4 py-2.5">
                    {t('browseAllCarpets')}
                  </Link>
                  <Link href="/pages/custom-carpets" className="btn-dark text-xs px-4 py-2.5">
                    Request Custom Size
                  </Link>
                </div>
              </div>

              {fallbackAlternatives.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-brandText mb-3">
                    Popular Weaves in This Collection
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {fallbackAlternatives.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              className={`grid gap-4 ${
                cols === 'list'
                  ? 'grid-cols-1'
                  : cols === 2
                  ? 'grid-cols-2'
                  : cols === 3
                  ? 'grid-cols-2 md:grid-cols-3'
                  : 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
              }`}
            >
              {paginated.map((p) => (
                <ProductCard key={p.id} product={p} layout={cols === 'list' ? 'list' : 'grid'} />
              ))}
            </div>
          )}

          {totalPages > 1 && (() => {
            const pagesToShow: (number | 'ellipsis')[] = [];
            for (let p = 1; p <= totalPages; p += 1) {
              if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
                pagesToShow.push(p);
              } else if (pagesToShow[pagesToShow.length - 1] !== 'ellipsis') {
                pagesToShow.push('ellipsis');
              }
            }
            return (
              <div className="flex justify-center flex-wrap gap-1.5 sm:gap-2 mt-9">
                {pagesToShow.map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span
                      key={`el-${idx}`}
                      className="w-8 h-9 flex items-center justify-center text-xs text-brandMuted"
                    >
                      &hellip;
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      className={`w-9 h-9 border text-[13px] font-semibold ${
                        currentPage === item
                          ? 'bg-headerBg text-white border-headerBg'
                          : 'bg-white border-frameBorder'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
                <button
                  type="button"
                  aria-label="Next page"
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  className="w-9 h-9 border border-frameBorder bg-white flex items-center justify-center"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Mobile Filters Slide-Over Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 bg-black/55 z-50 lg:hidden flex"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-[310px] max-w-[88vw] h-full bg-pageBg text-brandText p-5 overflow-y-auto flex flex-col gap-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-cardBorder pb-3">
              <strong className="text-base font-bold">
                Filter Carpets {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </strong>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close Filters"
                className="p-2 -mr-2 rounded hover:bg-white/70"
              >
                <X size={20} />
              </button>
            </div>

            {/* Quick Category Pills */}
            <div className="border-b border-cardBorder pb-4">
              <h3 className="text-sm font-bold mb-2">Categories</h3>
              <div className="flex flex-wrap gap-1.5">
                <Link
                  href="/collections/all"
                  onClick={() => setMobileFiltersOpen(false)}
                  className={`px-2.5 py-1 border text-xs ${
                    slug === 'all' ? 'bg-accent text-white border-accent font-bold' : 'bg-white border-frameBorder'
                  }`}
                >
                  All ({products.length})
                </Link>
                {categories
                  .filter((c) => !c.parentSlug && c.slug !== 'all')
                  .map((c) => (
                    <Link
                      key={c.id}
                      href={`/collections/${c.slug}`}
                      onClick={() => setMobileFiltersOpen(false)}
                      className={`px-2.5 py-1 border text-xs ${
                        slug === c.slug
                          ? 'bg-accent text-white border-accent font-bold'
                          : 'bg-white border-frameBorder'
                      }`}
                    >
                      {c.title}
                    </Link>
                  ))}
              </div>
            </div>

            {/* Color */}
            <div className="border-b border-cardBorder pb-4">
              <h3 className="text-sm font-bold mb-2">Color</h3>
              <div className="flex flex-wrap gap-2">
                {COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(selectedColor === sw.name ? null : sw.name);
                      setPage(1);
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 border text-xs ${
                      selectedColor === sw.name
                        ? 'border-accent bg-white font-bold'
                        : 'border-frameBorder bg-white'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <span>{sw.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="border-b border-cardBorder pb-4">
              <h3 className="text-sm font-bold mb-2">Carpet Size</h3>
              <div className="flex flex-wrap gap-1.5">
                {SIZE_OPTIONS.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setSelectedSize(selectedSize === sz ? null : sz);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 border text-xs ${
                      selectedSize === sz
                        ? 'bg-headerBg text-white border-headerBg'
                        : 'bg-white border-frameBorder'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Material & Weave */}
            <div className="border-b border-cardBorder pb-4">
              <h3 className="text-sm font-bold mb-2">Material</h3>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {MATERIAL_OPTIONS.map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => {
                      setSelectedMaterial(selectedMaterial === mat ? null : mat);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 border text-xs ${
                      selectedMaterial === mat
                        ? 'bg-accent text-white border-accent'
                        : 'bg-white border-frameBorder'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </div>
              <h3 className="text-sm font-bold mb-2">Weave</h3>
              <div className="flex flex-wrap gap-1.5">
                {WEAVE_OPTIONS.map((wv) => (
                  <button
                    key={wv}
                    type="button"
                    onClick={() => {
                      setSelectedWeave(selectedWeave === wv ? null : wv);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 border text-xs ${
                      selectedWeave === wv
                        ? 'bg-accent text-white border-accent'
                        : 'bg-white border-frameBorder'
                    }`}
                  >
                    {wv}
                  </button>
                ))}
              </div>
            </div>

            {/* Room */}
            <div className="border-b border-cardBorder pb-4">
              <h3 className="text-sm font-bold mb-2">Shop by Room</h3>
              <div className="flex flex-wrap gap-1.5">
                {ROOM_OPTIONS.map((rm) => (
                  <button
                    key={rm}
                    type="button"
                    onClick={() => {
                      setSelectedRoom(selectedRoom === rm ? null : rm);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 border text-xs ${
                      selectedRoom === rm
                        ? 'bg-accent text-white border-accent'
                        : 'bg-white border-frameBorder'
                    }`}
                  >
                    {rm}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags & Style */}
            {(() => {
              const tagCounts = new Map<string, number>();
              for (const p of products) {
                for (const t of p.tags || []) {
                  const clean = t.trim();
                  if (clean) tagCounts.set(clean, (tagCounts.get(clean) || 0) + 1);
                }
              }
              const topTags = Array.from(tagCounts.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 16)
                .map(([t]) => t);
              if (topTags.length === 0) return null;
              return (
                <div className="border-b border-cardBorder pb-4">
                  <h3 className="text-sm font-bold mb-2">Tags &amp; Style</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {topTags.map((tg) => (
                      <button
                        key={tg}
                        type="button"
                        onClick={() => {
                          setSelectedTag(selectedTag === tg ? null : tg);
                          setPage(1);
                        }}
                        className={`px-2.5 py-1 border text-xs ${
                          selectedTag === tg
                            ? 'bg-headerBg text-white border-headerBg'
                            : 'bg-white border-frameBorder'
                        }`}
                      >
                        {tg}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Price */}
            <div className="border-b border-cardBorder pb-4">
              <h3 className="text-sm font-bold mb-2">Price</h3>
              <div className="flex flex-col gap-2.5">
                <p className="text-xs text-brandMuted">
                  Up to {formatPrice(highestPrice)}
                </p>
                <input
                  type="range"
                  min={0}
                  max={displayHighestPrice}
                  value={displayMaxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value) / activeRate);
                    setPage(1);
                  }}
                  className="w-full accent-accent"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-brandMuted mb-1">From ({currency})</label>
                    <input
                      type="number"
                      min={0}
                      max={displayMaxPrice}
                      value={displayMinPrice}
                      onChange={(e) => {
                        setMinPrice((Number(e.target.value) || 0) / activeRate);
                        setPage(1);
                      }}
                      className="w-full min-w-0 p-1.5 border border-frameBorder bg-white text-base sm:text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-brandMuted mb-1">To ({currency})</label>
                    <input
                      type="number"
                      min={displayMinPrice}
                      max={displayHighestPrice}
                      value={displayMaxPrice}
                      onChange={(e) => {
                        const raw = Number(e.target.value);
                        setMaxPrice(Number.isFinite(raw) && raw > 0 ? raw / activeRate : highestPrice);
                        setPage(1);
                      }}
                      className="w-full min-w-0 p-1.5 border border-frameBorder bg-white text-base sm:text-[13px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Availability */}
            <div className="border-b border-cardBorder pb-4 flex flex-col gap-2 text-xs">
              <h3 className="text-sm font-bold">Availability</h3>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inStockOnly === true}
                  onChange={() => setInStockOnly(inStockOnly === true ? null : true)}
                />
                <span>In Stock ({products.filter((p) => p.inStock).length})</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inStockOnly === false}
                  onChange={() => setInStockOnly(inStockOnly === false ? null : false)}
                />
                <span>Out Of Stock ({products.filter((p) => !p.inStock).length})</span>
              </label>
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  clearAll();
                  setMobileFiltersOpen(false);
                }}
                className="btn-outline py-2 text-xs"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary py-2 text-xs"
              >
                Show ({filtered.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
