'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Gift,
  ShieldCheck,
  Headphones,
  Truck,
  RotateCcw,
  Star,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import {
  ASSETS,
  CategoryItem,
  ProductItem,
  BlogPost,
  DEFAULT_SITE_MEDIA,
  SiteMediaData,
  TESTIMONIALS,
} from '@/data/catalog';
import { ProductCard } from '@/components/ProductCard';
import { AnimatedCount, AnimatedTextNumbers, ScrollReveal } from '@/components/ScrollReveal';
import { HeroSlider } from '@/components/HeroSlider';

interface HomeClientProps {
  categories: CategoryItem[];
  products: ProductItem[];
  blogs: BlogPost[];
  siteMedia?: SiteMediaData;
}

export const HomeClient: React.FC<HomeClientProps> = ({
  categories,
  products,
  blogs,
  siteMedia = DEFAULT_SITE_MEDIA,
}) => {
  const featuredCfg = siteMedia.featuredSection || DEFAULT_SITE_MEDIA.featuredSection!;
  const trendingCfg = siteMedia.trendingSection || DEFAULT_SITE_MEDIA.trendingSection!;
  const testimonialsCfg =
    siteMedia.testimonialsSection || DEFAULT_SITE_MEDIA.testimonialsSection!;
  const blogsCfg = siteMedia.blogsSection || DEFAULT_SITE_MEDIA.blogsSection!;

  const configuredTabSlugs =
    featuredCfg.tabSlugs && featuredCfg.tabSlugs.length > 0
      ? featuredCfg.tabSlugs
      : ['modern-rugs', 'traditional-rugs', 'wool-rugs'];

  const featuredTabs = configuredTabSlugs.map((slug) => {
    const matched = categories.find((c) => c.slug === slug);
    return {
      id: slug,
      label: (matched?.title || slug.replace(/-/g, ' ')).toUpperCase(),
    };
  });

  const [activeTab, setActiveTab] = useState<string>(featuredTabs[0]?.id || 'modern-rugs');
  const currentTab = featuredTabs.some((t) => t.id === activeTab)
    ? activeTab
    : featuredTabs[0]?.id || 'modern-rugs';
  const [featureOffset, setFeatureOffset] = useState(0);
  const [trendingOffset, setTrendingOffset] = useState(0);

  const [secondsLeft, setSecondsLeft] = useState(4 * 86400 + 11 * 3600 + 38 * 60 + 25);
  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  const filteredFeatured = products
    .filter((p) => {
      const allSlugs = [p.categorySlug, ...(p.categorySlugs || [])];
      const childSlugs = categories.filter((c) => c.parentSlug === currentTab).map((c) => c.slug);
      return (
        allSlugs.includes(currentTab) ||
        allSlugs.some((s) => childSlugs.includes(s)) ||
        p.isFeatured
      );
    })
    .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)))
    .slice(0, 8);
  const visibleFeatured =
    filteredFeatured.length > 0
      ? [
          ...filteredFeatured.slice(featureOffset),
          ...filteredFeatured.slice(0, featureOffset),
        ].slice(0, 6)
      : [];

  const trendingList = products.filter((p) => p.isTrending).slice(0, 8);
  const visibleTrending =
    trendingList.length > 0
      ? [...trendingList.slice(trendingOffset), ...trendingList.slice(0, trendingOffset)].slice(0, 6)
      : [];

  return (
    <div>
      {/* 1. Hero Split Banner */}
      <HeroSlider siteMedia={siteMedia} />

      <div className="fringe-divider" />

      {/* 2. Shop By Categories */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-9">
        <ScrollReveal variant="blurRise" className="text-center max-w-[640px] mx-auto mb-6">
          <h2 className="text-3xl md:text-[34px] font-bold text-brandText">
            {siteMedia.categorySectionTitle || 'Shop By'}{' '}
            <span className="text-accent underline underline-offset-8 decoration-2">
              {siteMedia.categorySectionHighlight || 'Categories'}
            </span>
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {(categories.some((c) => c.showOnHome !== false && !c.parentSlug)
            ? categories.filter((c) => c.showOnHome !== false && !c.parentSlug)
            : categories.filter((c) => !c.parentSlug)
          ).map((cat, idx) => (
            <ScrollReveal key={cat.id} variant="diagCorner" delayMs={idx * 65}>
              <Link href={`/collections/${cat.slug}`} className="group text-center block">
                <div className="border border-frameBorder bg-[#e2ddd7] p-3 aspect-square mb-3 overflow-hidden transition-all duration-300 group-hover:border-gold group-hover:shadow-md">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                  }}
                />
              </div>
              <h3 className="text-[15px] font-bold mb-0.5">{cat.title}</h3>
              <span className="text-xs text-brandMuted">
                <AnimatedCount
                  value={(() => {
                    const childSl = categories.filter((c) => c.parentSlug === cat.slug).map((c) => c.slug);
                    const live = products.filter((p) => {
                      const allSlugs = [p.categorySlug, ...(p.categorySlugs || [])];
                      return allSlugs.includes(cat.slug) || allSlugs.some((s) => childSl.includes(s));
                    }).length;
                    return live || cat.count;
                  })()}
                />{' '}
                Items
              </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 3. Feature Products */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <ScrollReveal variant="slideRight" className="text-center max-w-[640px] mx-auto mb-5 md:mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-1.5">
            {featuredCfg.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-bold text-brandText mb-2">
            {featuredCfg.title}
          </h2>
          <p className="text-sm text-brandMuted">
            {featuredCfg.subtitle}
          </p>
        </ScrollReveal>

        <div className="flex justify-center gap-6 mb-5 flex-wrap">
          {featuredTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFeatureOffset(0);
              }}
              className={`pb-1.5 text-[13px] font-bold tracking-wider border-b-2 ${
                currentTab === tab.id
                  ? 'text-accent border-accent'
                  : 'text-brandMuted border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative md:px-11">
          <button
            type="button"
            aria-label="Previous"
            onClick={() =>
              setFeatureOffset(
                (featureOffset - 1 + filteredFeatured.length) % Math.max(1, filteredFeatured.length)
              )
            }
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-cardBorder text-brandText items-center justify-center shadow-md z-10 hover:bg-accent hover:text-white hover:border-accent transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
            {visibleFeatured.map((product, idx) => (
              <ScrollReveal
                key={`${currentTab}-${product.id}`}
                variant="flipTilt"
                delayMs={idx * 60}
                className="h-full"
              >
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next"
            onClick={() =>
              setFeatureOffset((featureOffset + 1) % Math.max(1, filteredFeatured.length))
            }
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-cardBorder text-brandText items-center justify-center shadow-md z-10 hover:bg-accent hover:text-white hover:border-accent transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            aria-label="Previous"
            onClick={() =>
              setFeatureOffset(
                (featureOffset - 1 + filteredFeatured.length) % Math.max(1, filteredFeatured.length)
              )
            }
            className="md:hidden w-9 h-9 rounded-full bg-white border border-frameBorder text-brandText flex items-center justify-center hover:bg-accent hover:text-white"
          >
            <ChevronLeft size={17} />
          </button>
          <Link href={featuredCfg.ctaLink || '/collections/all'} className="btn-primary">
            {featuredCfg.ctaLabel || 'See All Products'}
          </Link>
          <button
            type="button"
            aria-label="Next"
            onClick={() =>
              setFeatureOffset((featureOffset + 1) % Math.max(1, filteredFeatured.length))
            }
            className="md:hidden w-9 h-9 rounded-full bg-white border border-frameBorder text-brandText flex items-center justify-center hover:bg-accent hover:text-white"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 4. 3-Column Promo Banners */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {(siteMedia.promoBanners || DEFAULT_SITE_MEDIA.promoBanners).map((banner, idx) => (
            <ScrollReveal key={banner.id} variant="loomUnroll" delayMs={idx * 130}>
              <Link
                href={banner.link}
                className="group relative aspect-[4/3] sm:aspect-[4/5] md:aspect-auto md:h-[clamp(300px,calc(100svh-210px),480px)] overflow-hidden block"
              >
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                  }}
                />
                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center text-white p-6 transition-colors duration-500 group-hover:bg-black/50">
                  <div className="border border-white/0 group-hover:border-gold/70 p-5 transition-all duration-500">
                    <span className="text-xs tracking-[1.5px] mb-1.5 block">{banner.eyebrow}</span>
                    <h3 className="text-2xl font-bold mb-4">{banner.title}</h3>
                    <span className="inline-block border border-white px-5 py-2 text-[13px] font-semibold group-hover:bg-white group-hover:text-headerBg transition-colors">
                      {banner.ctaLabel || 'View Collection'}
                    </span>
                  </div>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 5. Trending Products */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <ScrollReveal variant="blurRise" className="text-center max-w-[640px] mx-auto mb-5 md:mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-1.5">
            {trendingCfg.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-bold text-brandText mb-2">
            {trendingCfg.title}
          </h2>
          <p className="text-sm text-brandMuted">
            {trendingCfg.subtitle}
          </p>
        </ScrollReveal>

        <div className="relative md:px-11">
          <button
            type="button"
            aria-label="Previous"
            onClick={() =>
              setTrendingOffset(
                (trendingOffset - 1 + trendingList.length) % Math.max(1, trendingList.length)
              )
            }
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-cardBorder text-brandText items-center justify-center shadow-md z-10 hover:bg-accent hover:text-white hover:border-accent transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
            {visibleTrending.map((product, idx) => (
              <ScrollReveal
                key={product.id}
                variant="slideLeft"
                delayMs={idx * 60}
                className="h-full"
              >
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next"
            onClick={() =>
              setTrendingOffset((trendingOffset + 1) % Math.max(1, trendingList.length))
            }
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-cardBorder text-brandText items-center justify-center shadow-md z-10 hover:bg-accent hover:text-white hover:border-accent transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            aria-label="Previous"
            onClick={() =>
              setTrendingOffset(
                (trendingOffset - 1 + trendingList.length) % Math.max(1, trendingList.length)
              )
            }
            className="md:hidden w-9 h-9 rounded-full bg-white border border-frameBorder text-brandText flex items-center justify-center hover:bg-accent hover:text-white"
          >
            <ChevronLeft size={17} />
          </button>
          <Link href={trendingCfg.ctaLink || '/collections/all'} className="btn-primary">
            {trendingCfg.ctaLabel || 'See All Products'}
          </Link>
          <button
            type="button"
            aria-label="Next"
            onClick={() =>
              setTrendingOffset((trendingOffset + 1) % Math.max(1, trendingList.length))
            }
            className="md:hidden w-9 h-9 rounded-full bg-white border border-frameBorder text-brandText flex items-center justify-center hover:bg-accent hover:text-white"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </section>

      {/* 6. Marquee Ticker */}
      <div className="bg-[#eae6e1] border-y border-cardBorder py-2.5 overflow-hidden">
        <div className="marquee-track">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="inline-flex items-center gap-2 text-sm font-semibold mx-9">
              <Gift size={16} />
              <span>Gift cards available</span>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Why Choose Us */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <ScrollReveal variant="pop" className="text-center max-w-[640px] mx-auto mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-1.5">
            WHY CHOOSE US
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-bold text-brandText mb-2">
            Explore Exceptional Features
          </h2>
          <p className="text-sm text-brandMuted">
            Discover our curated selection of premium carpets, designed to elevate your space with
            style and comfort..
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: <ShieldCheck size={22} />,
              title: '100% Secures Payments',
              desc: 'Shop with complete peace of mind using encrypted checkout and verified global payment methods.',
            },
            {
              icon: <Headphones size={22} />,
              title: 'Customer Support 24/7',
              desc: 'Our dedicated carpet specialists are available around the clock to help with sizing and styling.',
            },
            {
              icon: <Truck size={22} />,
              title: 'Free Shipping',
              desc: 'Get free delivery on all carpet orders, carefully rolled and insured right to your doorstep.',
            },
            {
              icon: <RotateCcw size={22} />,
              title: 'Money-Back Guarantee',
              desc: 'Try your carpet at home with our hassle-free 30-day return and exchange guarantee.',
            },
          ].map((feat, idx) => (
            <ScrollReveal
              key={feat.title}
              variant={idx === 0 ? 'slideRight' : idx === 3 ? 'slideLeft' : 'slideUp'}
              delayMs={idx * 85}
            >
              <div className="group bg-cardBg border border-cardBorder p-5 rounded h-full transition-all duration-300 hover:border-gold/60 hover:shadow-md">
              <div className="w-[46px] h-[46px] bg-accent text-white flex items-center justify-center rounded mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                {feat.icon}
              </div>
              <h3 className="text-base font-bold mb-2">{feat.title}</h3>
              <p className="text-[13px] text-brandMuted">{feat.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 8. Limited Time Offer Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 md:h-[clamp(360px,calc(100svh-165px),520px)] overflow-hidden">
        <div className="bg-geometric-pattern flex items-center justify-center px-6 py-8 md:px-10 md:py-8 text-center min-h-0">
          <ScrollReveal variant="slideRight" className="max-w-[480px] flex flex-col items-center">
            <p className="text-xs sm:text-sm font-semibold text-accent mb-1.5">{siteMedia.offer.eyebrow}</p>
            <h2 className="text-3xl sm:text-4xl md:text-[42px] font-bold mb-1.5">
              <AnimatedTextNumbers text={siteMedia.offer.title} />
            </h2>
            <h3 className="text-lg sm:text-[22px] font-semibold text-accent mb-4">
              {siteMedia.offer.subtitle}
            </h3>
            <div className="flex gap-2.5 sm:gap-3 mb-5">
              {[
                { val: days, label: 'Days' },
                { val: hours, label: 'Hours' },
                { val: mins, label: 'Mins' },
                { val: secs, label: 'Secs' },
              ].map((cd, cdIdx) => (
                <ScrollReveal key={cd.label} variant="pop" delayMs={cdIdx * 80}>
                  <div className="bg-white border border-frameBorder px-3 py-2 min-w-[58px] sm:min-w-[64px]">
                    <strong className="block text-lg sm:text-xl">
                      {String(cd.val).padStart(2, '0')}
                    </strong>
                    <span className="text-[11px] text-brandMuted">{cd.label}</span>
                  </div>
                </ScrollReveal>
              ))}
            </div>
            <Link href="/collections/living-room-rugs" className="btn-primary py-2.5 px-6">
              Explore Now
            </Link>
          </ScrollReveal>
        </div>
        <ScrollReveal
          variant="loomUnroll"
          delayMs={120}
          className="relative h-[240px] sm:h-[300px] md:h-full overflow-hidden"
        >
          <img
            src={siteMedia.offer.image}
            alt="Living Room Carpets Offer"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
            }}
          />
        </ScrollReveal>
      </section>

      <div className="fringe-divider" />

      {/* 9. Testimonials */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <ScrollReveal variant="slideRight" className="text-center max-w-[640px] mx-auto mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-1.5">
            {testimonialsCfg.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-bold text-brandText mb-2">
            {testimonialsCfg.title}
          </h2>
          <p className="text-sm text-brandMuted">
            {testimonialsCfg.subtitle}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {(testimonialsCfg.items && testimonialsCfg.items.length > 0
            ? testimonialsCfg.items
            : TESTIMONIALS
          ).map((t, idx) => (
            <ScrollReveal key={t.id} variant="flipTilt" delayMs={idx * 110} className="h-full">
              <div className="bg-cardBg border border-cardBorder p-5 md:p-6 relative h-full transition-all duration-300 hover:-translate-y-1.5 hover:border-gold/70 hover:shadow-lg">
                <div className="flex gap-1 mb-3.5">
                  {[...Array(Math.min(5, Math.max(1, t.rating || 5)))].map((_, i) => (
                    <Star key={i} size={15} fill="#E53935" color="#E53935" />
                  ))}
                </div>
                <p className="text-sm mb-5 relative z-10">{t.quote}</p>
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-11 h-11 object-cover rounded-[2px]"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                    }}
                  />
                  <div>
                    <strong className="block text-sm">{t.name}</strong>
                    <span className="text-xs text-brandMuted">{t.role}</span>
                  </div>
                </div>
                <span
                  className="absolute right-5 bottom-2 text-7xl leading-none text-accent/15 font-serif"
                  aria-hidden="true"
                >
                  &rdquo;
                </span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 10. Our Blogs */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <ScrollReveal variant="blurRise" className="text-center max-w-[640px] mx-auto mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-1.5">
            {blogsCfg.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-bold text-brandText mb-2">
            {blogsCfg.title}
          </h2>
          <p className="text-sm text-brandMuted">
            {blogsCfg.subtitle}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {blogs.slice(0, blogsCfg.maxCount || 4).map((post, idx) => (
            <ScrollReveal key={post.id} variant="cascadeSkew" delayMs={idx * 95} className="h-full">
              <article className="bg-white border border-cardBorder flex flex-col h-full">
              <Link
                href={`/blogs/news/${post.slug}`}
                className="relative aspect-[4/3] overflow-hidden block"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                  }}
                />
                <span className="absolute top-3 left-3 bg-headerBg text-white text-[10px] font-bold px-2 py-0.5">
                  {post.tag}
                </span>
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <div className="flex gap-3.5 text-[11px] text-brandMuted mb-2.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} /> {post.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare size={12} /> {post.comments} Comments
                  </span>
                </div>
                <h3 className="text-[15px] font-bold leading-snug mb-2">
                  <Link href={`/blogs/news/${post.slug}`} className="hover:text-accent">
                    {post.title}
                  </Link>
                </h3>
                <p className="text-[13px] text-brandMuted mb-4 flex-1">{post.excerpt}</p>
                <Link
                  href={`/blogs/news/${post.slug}`}
                  className="self-start border border-accent text-accent px-4 py-1.5 text-xs font-semibold hover:bg-accent hover:text-white transition-colors"
                >
                  Read more
                </Link>
              </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
};
