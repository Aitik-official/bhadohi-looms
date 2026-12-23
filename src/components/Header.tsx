'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Search,
  Heart,
  User,
  ShoppingBag,
  Menu,
  X,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Sparkles,
} from 'lucide-react';
import {
  ASSETS,
  CategoryItem,
  PRODUCTS,
  ProductItem,
} from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

export const Header: React.FC = () => {
  const {
    cartCount,
    wishlist,
    customer,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    currencies,
    languages,
    navCategories,
    footerConfig: socials,
    siteMedia,
    announcementText,
    currency,
    setCurrency,
    language,
    setLanguage,
    t,
    formatPrice,
  } = useStore();
  const brandLogo = siteMedia.branding?.logoUrl || ASSETS.logoWhite;
  const brandName = siteMedia.branding?.brandName || 'BHADOHI LOOMS';
  const brandTagline = siteMedia.branding?.tagline || 'ELEGANCE UNDERFOOT, ALWAYS';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [activeMegaSlug, setActiveMegaSlug] = useState<string>('');
  const [hoveredSubCat, setHoveredSubCat] = useState<CategoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ProductItem[]>([]);
  const [logoError, setLogoError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setMobileMenuOpen(false);
        setShopMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setIsSearchOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setSearchResults((data.products || []).slice(0, 6));
          return;
        }
      } catch {
        if (controller.signal.aborted) return;
      }
      setSearchResults(
        PRODUCTS.filter(
          (p) =>
            p.title.toLowerCase().includes(q.toLowerCase()) ||
            p.category.toLowerCase().includes(q.toLowerCase())
        ).slice(0, 6)
      );
    }, 200);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [searchQuery]);

  if (pathname.startsWith('/admin')) return null;

  const navLinkClass = (active: boolean) =>
    `relative text-[13px] xl:text-sm font-medium py-7 whitespace-nowrap transition-all duration-200 after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-accent after:origin-center after:transition-transform after:duration-300 after:ease-out ${
      active
        ? 'text-accent font-semibold after:scale-x-100'
        : 'after:scale-x-0 hover:text-accent hover:-translate-y-[1px] hover:after:scale-x-100'
    }`;

  return (
    <header className="sticky top-0 z-40">
      {/* Top Utility Bar (Desktop) */}
      <div className="hidden lg:flex items-center h-9 bg-white border-b border-[#EBEBEB] text-xs text-brandText">
        <div className="w-full max-w-site mx-auto px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-brandMuted">{t('followUs')}</span>
            <div className="flex items-center gap-2.5">
              <a href={socials.twitter || '#twitter'} aria-label="Twitter" className="hover:text-accent transition-all duration-200 hover:scale-110">
                <Twitter size={13} />
              </a>
              <a href={socials.facebook || '#facebook'} aria-label="Facebook" className="hover:text-accent transition-all duration-200 hover:scale-110">
                <Facebook size={13} />
              </a>
              <a href={socials.instagram || '#instagram'} aria-label="Instagram" className="hover:text-accent transition-all duration-200 hover:scale-110">
                <Instagram size={13} />
              </a>
              <a href={socials.linkedin || '#linkedin'} aria-label="LinkedIn" className="hover:text-accent transition-all duration-200 hover:scale-110">
                <Linkedin size={13} />
              </a>
            </div>
          </div>

          <div className="text-center">
            {language === 'HI' ? t('announcement') : announcementText || t('announcement')}{' '}
            <Link href="/pages/faqs" className="underline font-semibold ml-1">
              {t('seeDetails')}
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs outline-none cursor-pointer pr-1"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code} {l.label}
                </option>
              ))}
            </select>
            <span className="text-gray-300">|</span>
            <select
              aria-label="Select Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="bg-transparent text-xs outline-none cursor-pointer pr-1"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Compact Mobile & Tablet Utility Strip */}
      <div className="lg:hidden flex items-center justify-between gap-2 min-h-[32px] px-3 sm:px-6 py-1 bg-white border-b border-[#EBEBEB] text-[11px] text-brandText">
        <Link href="/pages/faqs" className="truncate font-medium hover:text-accent min-w-0">
          {language === 'HI' ? t('announcement') : announcementText || t('announcement')}
        </Link>
        <div className="flex items-center gap-1.5 shrink-0">
          <select
            aria-label="Select Language Mobile Strip"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-transparent text-[11px] font-medium outline-none cursor-pointer max-w-[76px]"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.code}
              </option>
            ))}
          </select>
          <span className="text-gray-300">|</span>
          <select
            aria-label="Select Currency Mobile Strip"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="bg-transparent text-[11px] font-medium outline-none cursor-pointer max-w-[92px]"
          >
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Header */}
      <div
        className={`text-brandText h-[72px] sm:h-[86px] lg:h-[92px] flex items-center border-b border-gold/40 backdrop-blur-md transition-all duration-300 ${
          scrolled ? 'bg-bannerBg/95 shadow-md' : 'bg-bannerBg shadow-sm'
        }`}
      >
        <div className="w-full max-w-site mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-5 relative">
          <button
            type="button"
            className="lg:hidden text-brandText p-2 -ml-2 rounded hover:bg-white/40 transition-transform duration-200 active:scale-95"
            aria-label="Open Menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>

          <Link href="/" className="group flex items-center gap-2.5 shrink-0 min-w-0">
            {!logoError ? (
              <img
                src={brandLogo}
                alt={brandName}
                className="h-12 sm:h-[72px] w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="flex flex-col leading-tight transition-transform duration-300 group-hover:scale-105">
                <span className="text-base sm:text-lg font-bold tracking-[1.5px] text-brandText">
                  {brandName.toUpperCase()}
                </span>
                <span className="text-[9px] sm:text-[10px] tracking-[1.2px] text-brandMuted">
                  {brandTagline}
                </span>
              </div>
            )}
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 h-full" aria-label="Main Navigation">
            <Link href="/" className={navLinkClass(pathname === '/')}>
              {t('navHome')}
            </Link>

            {(() => {
              const megaGroups = navCategories.filter(
                (cat) => cat.showInNavbar !== false && !cat.parentSlug
              );
              const isShopActive =
                pathname.startsWith('/collections') || shopMenuOpen;
              const currentGroup =
                megaGroups.find((g) => g.slug === activeMegaSlug) || megaGroups[0];
              const currentSubs = currentGroup
                ? navCategories.filter(
                    (sub) =>
                      sub.parentSlug === currentGroup.slug && sub.showInNavbar !== false
                  )
                : [];
              const spotlight = hoveredSubCat || currentSubs[0] || currentGroup;

              const sizeHints: Record<string, string> = {
                '4x6-ft-carpets': 'Accent & Study Corners',
                '5x8-ft-carpets': 'Compact Living & Queen Bed',
                '6x9-ft-carpets': 'Standard Lounge & Dining',
                '8x10-ft-carpets': 'Living Room Centerpiece',
                '9x12-ft-carpets': 'Grand Seating & King Suite',
                '10x14-ft-carpets': 'Banquet & Open Villa',
              };

              return (
                <div
                  className="group h-full flex items-center"
                  onMouseEnter={() => {
                    setShopMenuOpen(true);
                    if (!activeMegaSlug && megaGroups[0]) {
                      setActiveMegaSlug(megaGroups[0].slug);
                    }
                  }}
                  onMouseLeave={() => {
                    setShopMenuOpen(false);
                    setHoveredSubCat(null);
                  }}
                >
                  <Link
                    href="/collections/all"
                    onClick={() => setShopMenuOpen(false)}
                    className={`inline-flex items-center gap-1 ${navLinkClass(isShopActive)}`}
                  >
                    <span>{t('navShopAll')}</span>
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-300 ease-out shrink-0 ${
                        shopMenuOpen ? 'rotate-180' : 'group-hover:rotate-180'
                      }`}
                    />
                  </Link>

                  {megaGroups.length > 0 && currentGroup && (
                    <div
                      className={`absolute left-0 right-0 top-full before:content-[''] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3 bg-pageBg text-brandText border-t-2 border-b border-gold/50 shadow-2xl z-50 transition-all duration-200 ease-out ${
                        shopMenuOpen
                          ? 'opacity-100 visible translate-y-0 pointer-events-auto'
                          : 'opacity-0 invisible translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:pointer-events-auto'
                      }`}
                    >
                      <div className="max-w-site mx-auto grid grid-cols-[220px_1fr_270px] min-h-[340px]">
                        {/* Left Rail: Category Group Tabs */}
                        <div className="bg-cardBg border-r border-cardBorder p-4 flex flex-col justify-between">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brandMuted px-2.5 mb-2">
                              Browse By
                            </p>
                            <div className="flex flex-col gap-1">
                              {megaGroups.map((group) => {
                                const isSel = group.slug === currentGroup.slug;
                                const subCount = navCategories.filter(
                                  (s) => s.parentSlug === group.slug && s.showInNavbar !== false
                                ).length;
                                return (
                                  <Link
                                    key={group.id}
                                    href={`/collections/${group.slug}`}
                                    onMouseEnter={() => {
                                      setActiveMegaSlug(group.slug);
                                      setHoveredSubCat(null);
                                    }}
                                    onClick={() => setShopMenuOpen(false)}
                                    className={`flex items-center justify-between px-3 py-2.5 text-[13px] rounded-r transition-all ${
                                      isSel
                                        ? 'bg-white text-accent font-bold border-l-[3px] border-accent shadow-sm'
                                        : 'text-brandText hover:bg-white/60 hover:text-accent border-l-[3px] border-transparent'
                                    }`}
                                  >
                                    <span>{group.navbarAlias || group.title}</span>
                                    <span
                                      className={`text-[11px] ${
                                        isSel ? 'text-accent' : 'text-brandMuted'
                                      }`}
                                    >
                                      {subCount}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>

                          <Link
                            href="/collections/all"
                            onClick={() => setShopMenuOpen(false)}
                            className="mt-4 mx-1 py-2 px-3 bg-headerBg hover:bg-accent text-white text-xs font-bold tracking-wider uppercase text-center rounded-[2px] transition-colors"
                          >
                            View All Carpets &rarr;
                          </Link>
                        </div>

                        {/* Center Panel: Visual Subcategory Cards */}
                        <div className="p-6 flex flex-col justify-between bg-pageBg">
                          <div>
                            <div className="flex items-baseline justify-between border-b border-cardBorder pb-3 mb-4">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold block">
                                  Bhadohi Looms Collection
                                </span>
                                <h3 className="font-serif text-2xl font-bold text-brandText">
                                  Shop by {currentGroup.navbarAlias || currentGroup.title}
                                </h3>
                              </div>
                              <Link
                                href={`/collections/${currentGroup.slug}`}
                                onClick={() => setShopMenuOpen(false)}
                                className="text-xs font-bold text-accent hover:underline"
                              >
                                Explore {currentGroup.navbarAlias || currentGroup.title} &rarr;
                              </Link>
                            </div>

                            <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5">
                              {currentSubs.map((sub) => {
                                const isActiveSub = hoveredSubCat?.slug === sub.slug;
                                const hint = sizeHints[sub.slug];
                                return (
                                  <Link
                                    key={sub.id}
                                    href={`/collections/${sub.slug}`}
                                    onMouseEnter={() => setHoveredSubCat(sub)}
                                    onClick={() => setShopMenuOpen(false)}
                                    className={`flex items-center gap-3 p-2 rounded border transition-all ${
                                      isActiveSub
                                        ? 'bg-white border-gold shadow-md -translate-y-[1px]'
                                        : 'bg-white/80 border-cardBorder hover:bg-white hover:border-gold/70'
                                    }`}
                                  >
                                    <img
                                      src={sub.image || ASSETS.fallbackCarpet}
                                      alt={sub.title}
                                      className="w-11 h-11 object-cover rounded-[2px] border border-cardBorder shrink-0 bg-cardBg"
                                      onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).src =
                                          ASSETS.fallbackCarpet;
                                      }}
                                    />
                                    <div className="min-w-0">
                                      <span className="block text-[13px] font-semibold text-brandText truncate">
                                        {sub.navbarAlias || sub.title}
                                      </span>
                                      <span className="block text-[11px] text-brandMuted truncate">
                                        {hint || `${sub.count} designs`}
                                      </span>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>

                          <div className="mt-5 pt-3 border-t border-cardBorder flex items-center justify-between text-[11px] text-brandMuted">
                            <span>Handcrafted in Bhadohi &bull; Insured Express Delivery</span>
                            <Link
                              href="/pages/size-guide"
                              onClick={() => setShopMenuOpen(false)}
                              className="font-semibold text-accent hover:underline"
                            >
                              Not sure of size? Open Size Guide &rarr;
                            </Link>
                          </div>
                        </div>

                        {/* Right Panel: Live Editorial Spotlight Card */}
                        {spotlight && (
                          <div className="p-5 bg-cardBg/70 border-l border-cardBorder flex flex-col">
                            <Link
                              href={`/collections/${spotlight.slug}`}
                              onClick={() => setShopMenuOpen(false)}
                              className="group/card relative flex-1 min-h-[260px] rounded overflow-hidden border border-frameBorder shadow-md block"
                            >
                              <img
                                src={spotlight.image || ASSETS.fallbackCarpet}
                                alt={spotlight.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src =
                                    ASSETS.fallbackCarpet;
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#24130b]/90 via-[#24130b]/35 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9DCC5] mb-1">
                                  Featured Selection
                                </span>
                                <h4 className="font-serif text-xl font-bold leading-tight">
                                  {spotlight.navbarAlias || spotlight.title}
                                </h4>
                                <p className="text-[11px] text-white/80 mt-1 line-clamp-2">
                                  {spotlight.description ||
                                    'Artisanal carpets woven with pure natural fibers in Bhadohi.'}
                                </p>
                                <span className="inline-block mt-2.5 text-[11px] font-bold uppercase tracking-wider text-gold group-hover/card:underline">
                                  Browse Collection &rarr;
                                </span>
                              </div>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <Link
              href="/pages/custom-carpets"
              className={navLinkClass(pathname === '/pages/custom-carpets')}
            >
              {t('navCustomCarpets')}
            </Link>

            <Link
              href="/blogs/news"
              className={navLinkClass(pathname.startsWith('/blogs'))}
            >
              {t('navJournal')}
            </Link>

            <Link
              href="/pages/about-us"
              className={navLinkClass(pathname === '/pages/about-us')}
            >
              {t('navAbout')}
            </Link>

            <Link
              href="/pages/contact"
              className={navLinkClass(pathname === '/pages/contact')}
            >
              {t('navContact')}
            </Link>
          </nav>

          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <Link
              href={customer ? '/account' : '/login'}
              aria-label={customer ? 'My Account' : 'Sign In'}
              title={customer ? customer.name : 'Sign In'}
              className="p-2 -m-0.5 hover:text-accent transition-all duration-200 hover:scale-105 active:scale-95 flex items-center gap-1 text-xs"
            >
              <User size={19} />
              {customer && <span className="hidden xl:inline">{customer.name.split(' ')[0]}</span>}
            </Link>
            <Link
              href="/pages/wishlist"
              aria-label="Wishlist"
              className="relative p-2 -m-0.5 hover:text-accent transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0 bg-accent text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              aria-label="Search"
              onClick={() => setIsSearchOpen(true)}
              className="p-2 -m-0.5 hover:text-accent transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <Search size={19} />
            </button>
            <button
              type="button"
              aria-label="Cart"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 -m-0.5 hover:text-accent transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <ShoppingBag size={19} />
              <span className="absolute top-0.5 right-0 bg-accent text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Search Modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-3 sm:p-4 pt-12 sm:pt-24"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="bg-white text-brandText w-full max-w-3xl rounded-md shadow-2xl border border-gold/40 p-4 sm:p-6 animate-pageIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center text-xs font-bold tracking-wider mb-4">
              <span className="flex items-center gap-1.5 text-accent">
                <Sparkles size={14} /> {t('searchTitle')}
              </span>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close"
                className="p-2 -mr-2 rounded hover:bg-pageBg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 border border-frameBorder bg-pageBg/60 rounded px-3 sm:px-3.5 py-2 sm:py-2.5 focus-within:border-accent">
              <Search size={18} className="text-brandMuted shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    setIsSearchOpen(false);
                    router.push(`/collections/all?q=${encodeURIComponent(searchQuery)}`);
                  }
                }}
                className="flex-1 min-w-0 bg-transparent outline-none text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-brandMuted hover:text-brandText shrink-0 px-1.5 py-1"
                >
                  Clear
                </button>
              )}
            </div>

            {!searchQuery.trim() ? (
              <div className="mt-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brandMuted mb-2.5">
                  Popular Collections
                </p>
                <div className="flex flex-wrap gap-2">
                  {navCategories
                    .filter((c) => c.showInNavbar !== false)
                    .slice(0, 6)
                    .map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/collections/${cat.slug}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="px-3 py-1.5 bg-pageBg border border-cardBorder rounded text-xs font-semibold hover:border-accent hover:text-accent transition-colors"
                      >
                        {cat.navbarAlias || cat.title}
                      </Link>
                    ))}
                </div>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="mt-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto">
                  {searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center gap-3 p-2.5 border border-cardBorder rounded hover:border-accent transition-colors"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-14 h-16 object-cover rounded-[2px] shrink-0"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{item.title}</p>
                        <p className="text-xs text-brandMuted">Size: {item.size}</p>
                        <p className="text-xs font-bold text-accent mt-0.5">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-cardBorder text-right">
                  <Link
                    href={`/collections/all?q=${encodeURIComponent(searchQuery)}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="text-xs font-bold text-accent underline"
                  >
                    View all results for &ldquo;{searchQuery}&rdquo; &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-sm text-brandMuted mt-5 text-center py-4">
                No carpets found matching &ldquo;{searchQuery}&rdquo;.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/55 z-50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[300px] max-w-[85vw] h-full bg-white text-brandText p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center font-bold pb-3.5 border-b border-cardBorder mb-3">
              <span>BHADOHI LOOMS</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 -mr-2 rounded hover:bg-pageBg"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('navHome')}
              </Link>
              <Link
                href="/collections/all"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('shopAllCarpets')}
              </Link>
              {navCategories
                .filter((c) => c.showInNavbar !== false && !c.parentSlug)
                .map((c) => (
                  <div key={c.id} className="flex flex-col">
                    <Link
                      href={`/collections/${c.slug}`}
                      className="text-sm font-semibold pl-2 text-brandText py-1.5 border-b border-[#f0ece6]"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {c.navbarAlias || c.title}
                    </Link>
                    {navCategories
                      .filter((sub) => sub.parentSlug === c.slug && sub.showInNavbar !== false)
                      .map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/collections/${sub.slug}`}
                          className="text-xs pl-7 text-brandMuted py-2 border-b border-[#f0ece6]"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          ↳ {sub.navbarAlias || sub.title}
                        </Link>
                      ))}
                  </div>
                ))}
              <Link
                href="/pages/custom-carpets"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6] text-accent"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('navCustomCarpets')}
              </Link>
              <Link
                href="/blogs/news"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('navJournal')}
              </Link>
              <Link
                href="/pages/about-us"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('navAbout')}
              </Link>
              <Link
                href="/pages/size-guide"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('sizeGuideNav')}
              </Link>
              <Link
                href="/pages/contact"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t('navContact')}
              </Link>
              <div className="pt-3 mt-2 border-t border-cardBorder flex flex-col gap-2">
                <label className="text-[11px] font-semibold text-brandMuted uppercase">
                  {t('languageAndCurrency')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Mobile Language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full min-w-0 p-2 border border-frameBorder text-xs bg-white"
                  >
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.code} {l.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Mobile Currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full min-w-0 p-2 border border-frameBorder text-xs bg-white"
                  >
                    {currencies.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
