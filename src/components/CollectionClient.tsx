'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, ChevronRight, Grid, LayoutGrid, List, Search, X } from 'lucide-react';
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

const SIZE_OPTIONS = ['5×7 ft', '6×9 ft', '8×10 ft', '9×12 ft', 'Runner (2.5×10 ft)'];
const MATERIAL_OPTIONS = ['Wool', 'Silk', 'Silk & Wool', 'Jute & Wool'];
const WEAVE_OPTIONS = ['Hand-Knotted', 'Hand-Tufted', 'Flatweave'];
const ROOM_OPTIONS = ['Living Room', 'Bedroom', 'Office'];

export const CollectionClient: React.FC<Props> = ({ slug, categories, products }) => {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { formatPrice } = useStore();

  const [searchText, setSearchText] = useState(initialQuery);
  const [inStockOnly, setInStockOnly] = useState<boolean | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
  const [selectedWeave, setSelectedWeave] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(999);
  const [sortBy, setSortBy] = useState<'az' | 'za' | 'price-asc' | 'price-desc'>('az');
  const [cols, setCols] = useState<2 | 3 | 4 | 'list'>(4);
  const [page, setPage] = useState(1);
  const [availOpen, setAvailOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);

  const activeCategory = categories.find((c) => c.slug === slug);

  const filtered = useMemo(() => {
    let list = [...products];
    if (slug && slug !== 'all') {
      const childSlugs = categories
        .filter((c) => c.parentSlug === slug)
        .map((c) => c.slug);
      list = list.filter(
        (p) => p.categorySlug === slug || childSlugs.includes(p.categorySlug)
      );
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.vendor.toLowerCase().includes(q) ||
          (p.material || '').toLowerCase().includes(q)
      );
    }
    if (inStockOnly === true) list = list.filter((p) => p.inStock);
    if (inStockOnly === false) list = list.filter((p) => !p.inStock);
    if (selectedColor) list = list.filter((p) => p.colors.includes(selectedColor));
    if (selectedSize) {
      list = list.filter(
        (p) =>
          p.size.toLowerCase().includes(selectedSize.split(' ')[0].toLowerCase()) ||
          (p.sizes || []).some((s) => s.label === selectedSize)
      );
    }
    if (selectedMaterial) list = list.filter((p) => (p.material || 'Wool') === selectedMaterial);
    if (selectedWeave) list = list.filter((p) => (p.weave || 'Hand-Knotted') === selectedWeave);
    if (selectedRoom) list = list.filter((p) => (p.room || 'Living Room') === selectedRoom);

    list = list.filter((p) => p.price >= minPrice && p.price <= maxPrice);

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
    minPrice,
    maxPrice,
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
    setMinPrice(0);
    setMaxPrice(999);
    setPage(1);
  };

  const perPage = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  return (
    <div>
      <div className="bg-geometric-pattern py-5 md:py-6 text-center">
        <div className="max-w-site mx-auto px-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">{activeCategory ? activeCategory.title : 'Products'}</h1>
        </div>
      </div>
      <div className="fringe-divider" />

      {/* Main 2-Column Layout */}
      <section className="max-w-site mx-auto px-6 py-6 md:py-8 pb-12 grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-8 items-start">
        <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:pr-2">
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
            <h3 className="text-[15px] font-bold mb-2.5">Product Categories</h3>
            <ul className="flex flex-col gap-1.5 text-[13px]">
              <li>
                <Link
                  href="/collections/all"
                  className={slug === 'all' ? 'text-accent font-bold' : 'text-brandMuted hover:text-accent'}
                >
                  All Carpets ({products.length})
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
                        {c.title} ({c.count})
                      </Link>
                      {subCats.length > 0 && (
                        <ul className="mt-1 pl-3.5 flex flex-col gap-1 border-l border-cardBorder">
                          {subCats.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={`/collections/${sub.slug}`}
                                className={`text-xs ${
                                  slug === sub.slug
                                    ? 'text-accent font-bold'
                                    : 'text-brandMuted hover:text-accent'
                                }`}
                              >
                                {sub.title} ({sub.count})
                              </Link>
                            </li>
                          ))}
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
                <p className="text-xs text-brandMuted">The highest price is {formatPrice(999)}</p>
                <input
                  type="range"
                  min={0}
                  max={999}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setPage(1);
                  }}
                  className="w-full accent-accent"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-brandMuted mb-1">From</label>
                    <input
                      type="number"
                      min={0}
                      max={maxPrice}
                      value={minPrice}
                      onChange={(e) => setMinPrice(Number(e.target.value) || 0)}
                      className="w-full p-1.5 border border-frameBorder bg-white text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-brandMuted mb-1">To</label>
                    <input
                      type="number"
                      min={minPrice}
                      max={999}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value) || 999)}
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
        <div>
          <div className="flex justify-between items-center pb-4 mb-4 border-b border-cardBorder flex-wrap gap-3">
            <span className="text-[13px] font-semibold text-brandMuted">
              {filtered.length} products
            </span>

            <div className="flex items-center gap-4">
              <div className="flex gap-1.5">
                {[
                  { key: 'list' as const, icon: <List size={16} /> },
                  { key: 2 as const, icon: <Grid size={16} /> },
                  { key: 3 as const, icon: <LayoutGrid size={16} /> },
                  { key: 4 as const, icon: <span className="text-xs font-bold">4</span> },
                ].map((v) => (
                  <button
                    key={String(v.key)}
                    type="button"
                    onClick={() => setCols(v.key)}
                    className={`w-8 h-8 border flex items-center justify-center ${
                      cols === v.key
                        ? 'bg-headerBg text-white border-headerBg'
                        : 'bg-white border-cardBorder'
                    }`}
                  >
                    {v.icon}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-[13px]">
                <label htmlFor="sortSelect">Sort by:</label>
                <select
                  id="sortSelect"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-1.5 border border-frameBorder bg-white text-[13px]"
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
          {(selectedColor || selectedSize || selectedMaterial || selectedWeave || selectedRoom) && (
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
            <div className="text-center py-14 px-5 bg-white border border-cardBorder flex flex-col items-center gap-3.5">
              <p>No carpets match your selected filters.</p>
              <button type="button" className="btn-primary" onClick={clearAll}>
                Clear All Filters
              </button>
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

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-9">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 border text-[13px] font-semibold ${
                    currentPage === i + 1
                      ? 'bg-headerBg text-white border-headerBg'
                      : 'bg-white border-frameBorder'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next page"
                onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                className="w-9 h-9 border border-frameBorder bg-white flex items-center justify-center"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
