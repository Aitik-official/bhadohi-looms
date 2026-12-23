'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Award,
  Ruler,
  Scissors,
  ShieldCheck,
  Headphones,
  Truck,
  RotateCcw,
  Star,
  Calendar,
  MessageSquare,
  ArrowRight,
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
import {
  AnimatedCount,
  AnimatedTextNumbers,
  ParallaxFrame,
  ScrollProgressBar,
  ScrollReveal,
} from '@/components/ScrollReveal';
import { HeroSlider } from '@/components/HeroSlider';
import { useStore } from '@/context/StoreContext';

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
  const { t, language } = useStore();
  const featuredCfg = siteMedia.featuredSection || DEFAULT_SITE_MEDIA.featuredSection!;
  const trendingCfg = siteMedia.trendingSection || DEFAULT_SITE_MEDIA.trendingSection!;
  const testimonialsCfg =
    siteMedia.testimonialsSection || DEFAULT_SITE_MEDIA.testimonialsSection!;
  const blogsCfg = siteMedia.blogsSection || DEFAULT_SITE_MEDIA.blogsSection!;

  const configuredTabSlugs =
    featuredCfg.tabSlugs && featuredCfg.tabSlugs.length > 0
      ? featuredCfg.tabSlugs
      : ['modern-carpets', 'traditional-carpets', 'wool-carpets'];

  const featuredTabs = configuredTabSlugs.map((slug) => {
    const matched = categories.find((c) => c.slug === slug);
    return {
      id: slug,
      label: (matched?.title || slug.replace(/-/g, ' ')).toUpperCase(),
    };
  });

  const [activeTab, setActiveTab] = useState<string>(featuredTabs[0]?.id || 'modern-carpets');
  const currentTab = featuredTabs.some((t) => t.id === activeTab)
    ? activeTab
    : featuredTabs[0]?.id || 'modern-carpets';
  const [featureOffset, setFeatureOffset] = useState(0);
  const [trendingOffset, setTrendingOffset] = useState(0);

  const [secondsLeft, setSecondsLeft] = useState(() => {
    const targetIso = siteMedia.offer?.offerEndAt;
    if (targetIso) {
      const targetMs = new Date(targetIso).getTime();
      if (Number.isFinite(targetMs) && targetMs > Date.now()) {
        return Math.floor((targetMs - Date.now()) / 1000);
      }
    }
    return 4 * 86400 + 11 * 3600 + 38 * 60 + 25;
  });
  useEffect(() => {
    const targetIso = siteMedia.offer?.offerEndAt;
    if (targetIso) {
      const targetMs = new Date(targetIso).getTime();
      if (Number.isFinite(targetMs)) {
        setSecondsLeft(Math.max(0, Math.floor((targetMs - Date.now()) / 1000)));
      }
    }
    const timer = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [siteMedia.offer?.offerEndAt]);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  const filteredFeatured = products
    .filter((p) => {
      if (currentTab === 'all') return Boolean(p.isFeatured);
      const allSlugs = [p.categorySlug, ...(p.categorySlugs || [])];
      const childSlugs = categories.filter((c) => c.parentSlug === currentTab).map((c) => c.slug);
      return allSlugs.includes(currentTab) || allSlugs.some((s) => childSlugs.includes(s));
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

  const flaggedTrending = products.filter((p) => p.isTrending);
  const trendingList = (flaggedTrending.length > 0 ? flaggedTrending : products).slice(0, 8);
  const visibleTrending =
    trendingList.length > 0
      ? [...trendingList.slice(trendingOffset), ...trendingList.slice(0, trendingOffset)].slice(0, 6)
      : [];

  return (
    <div>
      <ScrollProgressBar />

      {/* 1. Hero Split Banner */}
      <HeroSlider siteMedia={siteMedia} />

      <div className="fringe-divider" />

      {/* 2. Shop By Categories */}
      <section id="shop-by-categories" className="max-w-site mx-auto px-4 sm:px-6 py-8 sm:py-10 md:py-12 scroll-mt-28">
        <ScrollReveal variant="blurRise" className="text-center max-w-[640px] mx-auto mb-7">
          <h2 className="text-3xl md:text-[34px] font-bold text-brandText">
            {language === 'HI' ? t('shopBy') : siteMedia.categorySectionTitle || t('shopBy')}{' '}
            <span className="text-accent underline underline-offset-8 decoration-2">
              {language === 'HI' ? t('categoriesWord') : siteMedia.categorySectionHighlight || t('categoriesWord')}
            </span>
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {(() => {
            const explicitlyShown = categories.filter(
              (c) => (!c.parentSlug && c.showOnHome !== false) || (Boolean(c.parentSlug) && c.showOnHome === true)
            );
            return explicitlyShown.length > 0
              ? explicitlyShown
              : categories.filter((c) => !c.parentSlug);
          })().map((cat, idx) => (
            <ScrollReveal key={cat.id} variant="reveal" delayMs={idx * 60}>
              <Link href={`/collections/${cat.slug}`} className="group text-center block">
                <div className="border border-frameBorder bg-[#e2ddd7] p-3 aspect-square mb-3 overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:border-gold group-hover:shadow-lg">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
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
                {t('itemsSuffix')}
              </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 3. Feature Products */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-7 sm:py-8 md:py-10">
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
          <div
            key={`${currentTab}-${featureOffset}`}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch animate-tabSwap"
          >
            {visibleFeatured.map((product, idx) => (
              <ScrollReveal
                key={`${currentTab}-${product.id}`}
                variant="reveal"
                delayMs={idx * 50}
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

        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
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
            {language === 'HI' ? t('seeAllProducts') : featuredCfg.ctaLabel || t('seeAllProducts')}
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
      <section className="max-w-site mx-auto px-4 sm:px-6 py-7 sm:py-8 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
          {(siteMedia.promoBanners || DEFAULT_SITE_MEDIA.promoBanners).map((banner, idx) => (
            <ScrollReveal key={banner.id} variant="loomUnroll" delayMs={idx * 130}>
              <Link
                href={banner.link}
                className="group relative aspect-[4/3] sm:aspect-[16/10] md:aspect-[4/5] lg:aspect-auto lg:h-[clamp(300px,calc(100svh-210px),480px)] overflow-hidden block"
              >
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                  }}
                />
                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center text-white p-3.5 sm:p-5 lg:p-6 transition-colors duration-500 group-hover:bg-black/50">
                  <div className="border border-white/0 group-hover:border-gold/70 p-3 sm:p-4 lg:p-5 transition-all duration-500 max-w-full">
                    <span className="text-[11px] sm:text-xs tracking-[1.5px] mb-1 sm:mb-1.5 block">{banner.eyebrow}</span>
                    <h3 className="text-xl lg:text-2xl font-bold mb-3 lg:mb-4">{banner.title}</h3>
                    <span className="inline-block border border-white px-4 lg:px-5 py-1.5 lg:py-2 text-xs lg:text-[13px] font-semibold group-hover:bg-white group-hover:text-headerBg transition-colors">
                      {language === 'HI' ? t('viewCollection') : banner.ctaLabel || t('viewCollection')}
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
      <section className="max-w-site mx-auto px-4 sm:px-6 py-7 sm:py-8 md:py-10">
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
          <div
            key={`trending-${trendingOffset}`}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch animate-tabSwap"
          >
            {visibleTrending.map((product, idx) => (
              <ScrollReveal
                key={product.id}
                variant="reveal"
                delayMs={idx * 50}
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

        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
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
            {language === 'HI' ? t('seeAllProducts') : trendingCfg.ctaLabel || t('seeAllProducts')}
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
          {[...Array(3)].flatMap((_, loopIdx) => {
            const marqueeIcons = [Truck, RotateCcw, Scissors, Award];
            const items =
              language !== 'HI' && siteMedia.marqueeItems && siteMedia.marqueeItems.length > 0
                ? siteMedia.marqueeItems.map((txt, idx) => ({
                    icon: marqueeIcons[idx % marqueeIcons.length],
                    text: txt,
                  }))
                : [
                    { icon: Truck, text: t('marqueeDelivery') },
                    { icon: RotateCcw, text: t('marqueeTrial') },
                    { icon: Scissors, text: t('marqueeCustom') },
                    { icon: Award, text: t('marqueeWool') },
                  ];
            return items.map((item, j) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${loopIdx}-${j}`}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold mx-8 text-brandText"
                >
                  <Icon size={15} className="text-accent" />
                  <span>{item.text}</span>
                </div>
              );
            });
          })}
        </div>
      </div>

      {/* 7. Why Choose Us */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-7 sm:py-8 md:py-10">
        <ScrollReveal variant="pop" className="text-center max-w-[640px] mx-auto mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-1.5">
            {language === 'HI' ? t('whyChooseUs') : siteMedia.whyChooseUsSection?.eyebrow || t('whyChooseUs')}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-bold text-brandText mb-2">
            {language === 'HI' ? t('exploreFeatures') : siteMedia.whyChooseUsSection?.title || t('exploreFeatures')}
          </h2>
          <p className="text-sm text-brandMuted">
            {language === 'HI'
              ? t('exploreFeaturesSub')
              : siteMedia.whyChooseUsSection?.subtitle || t('exploreFeaturesSub')}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(() => {
            const featureIcons = [
              <ShieldCheck key="s" size={22} />,
              <Headphones key="h" size={22} />,
              <Truck key="t" size={22} />,
              <RotateCcw key="r" size={22} />,
            ];
            const cmsItems =
              language !== 'HI' &&
              siteMedia.whyChooseUsSection?.items &&
              siteMedia.whyChooseUsSection.items.length > 0
                ? siteMedia.whyChooseUsSection.items
                : [
                    { title: t('featSecureTitle'), desc: t('featSecureDesc') },
                    { title: t('featSupportTitle'), desc: t('featSupportDesc') },
                    { title: t('featShippingTitle'), desc: t('featShippingDesc') },
                    { title: t('featTrialTitle'), desc: t('featTrialDesc') },
                  ];
            return cmsItems.map((feat, idx) => (
              <ScrollReveal
                key={`${feat.title}-${idx}`}
                variant="slideUp"
                delayMs={idx * 75}
              >
                <div className="group bg-cardBg border border-cardBorder p-5 rounded h-full transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg">
                  <div className="w-[46px] h-[46px] bg-accent text-white flex items-center justify-center rounded mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    {featureIcons[idx % featureIcons.length]}
                  </div>
                  <h3 className="text-base font-bold mb-2">{feat.title}</h3>
                  <p className="text-[13px] text-brandMuted">{feat.desc}</p>
                </div>
              </ScrollReveal>
            ));
          })()}
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 8. Limited Time Offer Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 md:h-[clamp(380px,calc(100svh-165px),520px)] overflow-hidden">
        <div className="bg-geometric-pattern flex items-center justify-center px-4 sm:px-6 py-7 sm:py-8 md:px-8 lg:px-10 text-center min-h-0">
          <ScrollReveal variant="slideRight" className="max-w-[480px] flex flex-col items-center">
            <p className="text-xs sm:text-sm font-semibold text-accent mb-1.5">{siteMedia.offer.eyebrow}</p>
            <h2 className="text-2xl sm:text-4xl md:text-[42px] font-bold mb-1.5">
              <AnimatedTextNumbers text={siteMedia.offer.title} />
            </h2>
            <h3 className="text-lg sm:text-[22px] font-semibold text-accent mb-4">
              {siteMedia.offer.subtitle}
            </h3>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-5">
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
            <Link
              href={siteMedia.offer.ctaLink || '/collections/living-room-carpets'}
              className="btn-primary py-2.5 px-6"
            >
              {language === 'HI' ? t('exploreNow') : siteMedia.offer.ctaLabel || t('exploreNow')}
            </Link>
          </ScrollReveal>
        </div>
        <ScrollReveal
          variant="loomUnroll"
          delayMs={100}
          className="relative h-[240px] sm:h-[300px] md:h-full overflow-hidden"
        >
          <ParallaxFrame strength={16} className="w-full h-full">
            <img
              src={siteMedia.offer.image}
              alt="Living Room Carpets Offer"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
              }}
            />
          </ParallaxFrame>
        </ScrollReveal>
      </section>

      <div className="fringe-divider" />

      {/* 9. Testimonials */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-7 sm:py-8 md:py-10">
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

      {/* 9B. Tailored Studios: Custom Carpets Atelier & Size Recommender */}
      <section className="max-w-site mx-auto px-4 sm:px-6 pt-2 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <ScrollReveal variant="slideRight" delayMs={0} className="h-full">
            <div className="group bg-headerBg text-white rounded-[4px] p-5 sm:p-7 flex flex-col justify-between gap-4 h-full transition-shadow duration-300 hover:shadow-xl">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-gold font-bold">
                  <Scissors size={13} /> {t('customAtelierBadge')}
                </span>
                <h3 className="text-2xl font-bold text-white">
                  {t('customAtelierTitle')}
                </h3>
                <p className="text-xs sm:text-sm text-[#E9DCC5] leading-relaxed">
                  {t('customAtelierDesc')}
                </p>
              </div>
              <Link
                href="/pages/custom-carpets"
                className="self-start btn-primary bg-gold border-gold text-headerBg hover:bg-[#d89c45] hover:border-[#d89c45] text-xs px-5 py-2.5"
              >
                {t('designCustomCarpet')} <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slideLeft" delayMs={90} className="h-full">
            <div className="group bg-cardBg border border-cardBorder rounded-[4px] p-5 sm:p-7 flex flex-col justify-between gap-4 h-full transition-all duration-300 hover:border-gold/60 hover:shadow-lg">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-accent font-bold">
                  <Ruler size={13} /> {t('sizeStudioBadge')}
                </span>
                <h3 className="text-2xl font-bold text-brandText">
                  {t('sizeStudioTitle')}
                </h3>
                <p className="text-xs sm:text-sm text-brandMuted leading-relaxed">
                  {t('sizeStudioDesc')}
                </p>
              </div>
              <Link
                href="/pages/size-guide"
                className="self-start btn-outline bg-white text-xs px-5 py-2.5"
              >
                {t('openSizeGuide')} <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 10. Our Blogs */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-7 sm:py-8 md:py-10">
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
            <ScrollReveal key={post.id} variant="reveal" delayMs={idx * 75} className="h-full">
              <article className="group bg-white border border-cardBorder flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg">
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
                <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] text-brandMuted mb-2.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} /> {post.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare size={12} /> {post.comments} {t('commentsSuffix')}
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
                  {t('readMore')}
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
