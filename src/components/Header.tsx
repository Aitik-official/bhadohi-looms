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
  CATEGORIES,
  CategoryItem,
  DEFAULT_FOOTER,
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
    currency,
    setCurrency,
    language,
    setLanguage,
    t,
    formatPrice,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ProductItem[]>([]);
  const [navCategories, setNavCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [socials, setSocials] = useState(DEFAULT_FOOTER);
  const [announcementText, setAnnouncementText] = useState('');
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
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.categories) && d.categories.length > 0) {
          setNavCategories(d.categories);
        }
      })
      .catch(() => {});
    fetch('/api/media')
      .then((r) => r.json())
      .then((d) => {
        if (d?.media?.footer) {
          setSocials(d.media.footer);
        }
        if (d?.media?.announcementText) {
          setAnnouncementText(d.media.announcementText);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setMobileMenuOpen(false);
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
      {/* Top Utility Bar */}
      <div className="hidden lg:flex items-center h-9 bg-white border-b border-[#EBEBEB] text-xs text-brandText">
        <div className="w-full max-w-site mx-auto px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-brandMuted">Follow Us:</span>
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

      {/* Main Header */}
      <div
        className={`text-brandText h-[86px] lg:h-[92px] flex items-center border-b border-gold/40 backdrop-blur-md transition-all duration-300 ${
          scrolled ? 'bg-bannerBg/95 shadow-md' : 'bg-bannerBg shadow-sm'
        }`}
      >
        <div className="w-full max-w-site mx-auto px-6 flex items-center justify-between gap-5 relative">
          <button
            type="button"
            className="lg:hidden text-brandText transition-transform duration-200 hover:scale-110 active:scale-95"
            aria-label="Open Menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>

          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            {!logoError ? (
              <img
                src={ASSETS.logoWhite}
                alt="Bhadohi Looms"
                className="h-16 sm:h-[72px] w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="flex flex-col leading-tight transition-transform duration-300 group-hover:scale-105">
                <span className="text-lg font-bold tracking-[1.5px] text-brandText">BHADOHI LOOMS</span>
                <span className="text-[10px] tracking-[1.2px] text-brandMuted">
                  ELEGANCE UNDERFOOT, ALWAYS
                </span>
              </div>
            )}
          </Link>

          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5" aria-label="Main Navigation">
            <Link href="/" className={navLinkClass(pathname === '/')}>
              {t('navHome')}
            </Link>

            <Link
              href="/collections/all"
              className={navLinkClass(pathname === '/collections/all')}
            >
              Shop All
            </Link>

            {navCategories
              .filter((cat) => cat.showInNavbar !== false && !cat.parentSlug)
              .map((cat) => {
                const subCats = navCategories.filter(
                  (sub) => sub.parentSlug === cat.slug && sub.showInNavbar !== false
                );
                const isCatActive =
                  pathname === `/collections/${cat.slug}` ||
                  subCats.some((sub) => pathname === `/collections/${sub.slug}`);

                if (subCats.length > 0) {
                  return (
                    <div key={cat.id} className="group relative">
                      <Link
                        href={`/collections/${cat.slug}`}
                        className={`inline-flex items-center gap-1 ${navLinkClass(isCatActive)}`}
                      >
                        <span>{cat.navbarAlias || cat.title}</span>
                        <ChevronDown
                          size={13}
                          className="transition-transform duration-300 ease-out group-hover:rotate-180 shrink-0"
                        />
                      </Link>
                      <div className="opacity-0 invisible translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-200 ease-out absolute top-full left-0 min-w-[220px] bg-white text-brandText py-2 shadow-xl border-t-2 border-accent z-50">
                        <Link
                          href={`/collections/${cat.slug}`}
                          className="block px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent border-b border-cardBorder transition-all duration-200 hover:bg-pageBg hover:pl-5"
                        >
                          All {cat.title}
                        </Link>
                        {subCats.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/collections/${sub.slug}`}
                            className="block px-4 py-2 text-sm transition-all duration-200 hover:bg-pageBg hover:text-accent hover:pl-5"
                          >
                            {sub.navbarAlias || sub.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={cat.id}
                    href={`/collections/${cat.slug}`}
                    className={navLinkClass(isCatActive)}
                  >
                    {cat.navbarAlias || cat.title}
                  </Link>
                );
              })}

            <Link
              href="/blogs/news"
              className={navLinkClass(pathname.startsWith('/blogs'))}
            >
              Journal
            </Link>

            <Link
              href="/pages/about-us"
              className={navLinkClass(pathname === '/pages/about-us')}
            >
              About
            </Link>

            <Link
              href="/pages/contact"
              className={navLinkClass(pathname === '/pages/contact')}
            >
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href={customer ? '/account' : '/login'}
              aria-label={customer ? 'My Account' : 'Sign In'}
              title={customer ? customer.name : 'Sign In'}
              className="hover:text-accent transition-all duration-200 hover:scale-105 active:scale-95 flex items-center gap-1 text-xs"
            >
              <User size={19} />
              {customer && <span className="hidden xl:inline">{customer.name.split(' ')[0]}</span>}
            </Link>
            <Link
              href="/pages/wishlist"
              aria-label="Wishlist"
              className="relative hover:text-accent transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-accent text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              aria-label="Search"
              onClick={() => setIsSearchOpen(true)}
              className="hover:text-accent transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <Search size={19} />
            </button>
            <button
              type="button"
              aria-label="Cart"
              onClick={() => setIsCartOpen(true)}
              className="relative hover:text-accent transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <ShoppingBag size={19} />
              <span className="absolute -top-2 -right-2.5 bg-accent text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Search Modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-16 sm:pt-24"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="bg-white text-brandText w-full max-w-3xl rounded-md shadow-2xl border border-gold/40 p-6 animate-pageIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center text-xs font-bold tracking-wider mb-4">
              <span className="flex items-center gap-1.5 text-accent">
                <Sparkles size={14} /> SEARCH BHADOHI LOOMS
              </span>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close"
                className="p-1 rounded hover:bg-pageBg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-3 border border-frameBorder bg-pageBg/60 rounded px-3.5 py-2.5 focus-within:border-accent">
              <Search size={18} className="text-brandMuted shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Search hand-knotted wool, Persian rugs, silk..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    setIsSearchOpen(false);
                    router.push(`/collections/all?q=${encodeURIComponent(searchQuery)}`);
                  }
                }}
                className="flex-1 bg-transparent outline-none text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-brandMuted hover:text-brandText"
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
            className="w-[300px] h-full bg-white text-brandText p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center font-bold pb-3.5 border-b border-cardBorder mb-3">
              <span>BHADOHI LOOMS</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)}>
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
                Shop All Carpets
              </Link>
              {navCategories
                .filter((c) => c.showInNavbar !== false && !c.parentSlug)
                .map((c) => (
                  <div key={c.id} className="flex flex-col">
                    <Link
                      href={`/collections/${c.slug}`}
                      className="text-sm pl-3.5 text-brandMuted py-1 border-b border-[#f0ece6]"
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
                          className="text-xs pl-7 text-brandMuted py-1 border-b border-[#f0ece6]"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          ↳ {sub.navbarAlias || sub.title}
                        </Link>
                      ))}
                  </div>
                ))}
              <Link
                href="/blogs/news"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Blog
              </Link>
              <Link
                href="/pages/about-us"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                About Us
              </Link>
              <Link
                href="/pages/size-guide"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Size Guide
              </Link>
              <Link
                href="/pages/contact"
                className="text-sm font-semibold py-1.5 border-b border-[#f0ece6]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact Us
              </Link>
              <div className="pt-3 mt-2 border-t border-cardBorder flex flex-col gap-2">
                <label className="text-[11px] font-semibold text-brandMuted uppercase">
                  Language &amp; Currency
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Mobile Language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="p-2 border border-frameBorder text-xs bg-white"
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
                    className="p-2 border border-frameBorder text-xs bg-white"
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
