'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ASSETS, DEFAULT_SITE_MEDIA, HeroSlide, SiteMediaData } from '@/data/catalog';

interface HeroSliderProps {
  siteMedia: SiteMediaData;
}

function renderAnimatedCharacters(
  text: string,
  baseDelayMs: number,
  stepMs: number
) {
  const words = text.split(/\s+/).filter(Boolean);
  let charCounter = 0;

  return words.map((word, wordIdx) => {
    const chars = Array.from(word);
    const wordStartIndex = charCounter;
    charCounter += chars.length;

    return (
      <React.Fragment key={`${wordIdx}-${word}`}>
        <span className="inline-block whitespace-nowrap" aria-hidden="true">
          {chars.map((char, charIdx) => (
            <span
              key={charIdx}
              className="animate-heroCharIn"
              style={{
                animationDelay: `${baseDelayMs + (wordStartIndex + charIdx) * stepMs}ms`,
              }}
            >
              {char}
            </span>
          ))}
        </span>
        {wordIdx < words.length - 1 ? ' ' : null}
      </React.Fragment>
    );
  });
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ siteMedia }) => {
  const slides: HeroSlide[] = useMemo(() => {
    if (siteMedia.heroSlides && siteMedia.heroSlides.length > 0) {
      return siteMedia.heroSlides;
    }
    return [
      {
        id: 'hero-1',
        eyebrow: siteMedia.hero?.eyebrow || DEFAULT_SITE_MEDIA.hero.eyebrow,
        headline: siteMedia.hero?.headline || DEFAULT_SITE_MEDIA.hero.headline,
        image: siteMedia.hero?.image || DEFAULT_SITE_MEDIA.hero.image,
      },
      ...(DEFAULT_SITE_MEDIA.heroSlides?.slice(1) || []),
    ];
  }, [siteMedia]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [scrollParallax, setScrollParallax] = useState(0);

  const safeIndex = activeIndex >= slides.length ? 0 : activeIndex;
  const currentSlide = slides[safeIndex];

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const y = Math.min(800, Math.max(0, window.scrollY));
      setScrollParallax(Number((y * 0.08).toFixed(2)));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5800);
    return () => clearInterval(timer);
  }, [slides.length, isPaused, safeIndex]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      className="relative grid grid-cols-1 grid-rows-[auto_1fr] md:grid-rows-1 md:grid-cols-2 h-[clamp(480px,calc(100svh-120px),740px)] sm:h-[clamp(500px,calc(100svh-134px),820px)] lg:h-[clamp(460px,calc(100svh-144px),900px)] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured carpet collections"
    >
      {/* Left Column — Fixed Geometric Panel with Character-by-Character Animated Text */}
      <div className="bg-geometric-pattern flex flex-col items-center justify-center px-4 sm:px-6 py-4 sm:py-6 md:py-6 md:px-8 lg:px-10 text-center min-h-0">
        <div className="max-w-[490px] w-full flex flex-col items-center">
          <svg
            key={`hero-emblem-${safeIndex}`}
            width="36"
            height="36"
            viewBox="0 0 40 40"
            fill="none"
            className="mb-2 sm:mb-3 shrink-0 w-7 h-7 sm:w-9 sm:h-9 animate-heroEmblemIn"
            aria-hidden="true"
          >
            <rect x="4" y="4" width="32" height="32" stroke="#6D5140" strokeWidth="1.8" />
            <path d="M20 9L31 20L20 31L9 20L20 9Z" stroke="#6D5140" strokeWidth="1.8" />
            <circle cx="20" cy="20" r="3.5" fill="#6D5140" />
          </svg>

          <div
            key={`hero-text-${safeIndex}-${currentSlide.id}`}
            className="w-full flex flex-col items-center"
          >
            <p
              aria-label={currentSlide.eyebrow}
              className="text-[11px] sm:text-sm font-semibold text-accent mb-1.5 sm:mb-2.5 tracking-wide"
            >
              {renderAnimatedCharacters(currentSlide.eyebrow, 0, 16)}
            </p>
            <h1
              aria-label={currentSlide.headline}
              className="text-xl sm:text-3xl lg:text-[40px] font-bold leading-[1.14] text-brandText mb-4 sm:mb-6"
            >
              {renderAnimatedCharacters(currentSlide.headline, 90, 16)}
            </h1>
          </div>

          <div
            className="flex gap-2.5 sm:gap-3 flex-wrap justify-center animate-heroFloatIn"
            style={{ animationDelay: '220ms' }}
          >
            <Link
              href={siteMedia.heroCtas?.primaryLink || '/collections/all'}
              className="btn-primary py-2 sm:py-2.5 px-5 sm:px-6 text-xs sm:text-sm"
            >
              {siteMedia.heroCtas?.primaryLabel || 'Shop Now'}
            </Link>
            <Link
              href={siteMedia.heroCtas?.secondaryLink || '/collections/all'}
              className="btn-outline py-2 sm:py-2.5 px-5 sm:px-6 text-xs sm:text-sm"
            >
              {siteMedia.heroCtas?.secondaryLabel || 'Our Collection'}
            </Link>
          </div>

          {slides.length > 1 && (
            <div className="mt-3 sm:mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full border border-brandText/25 bg-white/75 hover:bg-accent hover:text-white hover:border-accent flex items-center justify-center transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-1">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
                    aria-current={idx === safeIndex ? 'true' : undefined}
                    className="py-2 px-0.5 flex items-center justify-center"
                  >
                    <span
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === safeIndex
                          ? 'w-7 bg-accent'
                          : 'w-2.5 bg-brandText/30 hover:bg-brandText/55'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full border border-brandText/25 bg-white/75 hover:bg-accent hover:text-white hover:border-accent flex items-center justify-center transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Column — Absolute-bounded Image Track so natural image height never extends hero */}
      <div className="group relative h-full min-h-[190px] w-full overflow-hidden bg-[#DFD4C1]">
        <div
          className="absolute inset-0 flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.id || idx}
              className="w-full h-full shrink-0 relative overflow-hidden"
            >
              <div
                className="w-full h-full will-change-transform"
                style={
                  idx === safeIndex && scrollParallax > 0
                    ? { transform: `translate3d(0, ${scrollParallax}px, 0) scale(1.05)` }
                    : undefined
                }
              >
                <img
                  src={slide.image}
                  alt={slide.headline}
                  className={`w-full h-full object-cover object-center transition-transform duration-500 ease-out ${
                    idx === safeIndex ? 'animate-heroImageSettle' : 'scale-[1.08]'
                  }`}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous hero image"
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-accent text-brandText hover:text-white items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next hero image"
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-accent text-brandText hover:text-white items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300"
            >
              <ChevronRight size={18} />
            </button>
            <div className="flex items-center gap-1.5 absolute bottom-3 right-3 sm:bottom-4 sm:right-5 bg-brandText/75 backdrop-blur-sm text-white text-[11px] font-medium px-2.5 py-1 rounded-full">
              <span>{String(safeIndex + 1).padStart(2, '0')}</span>
              <span className="opacity-50">/</span>
              <span className="opacity-75">{String(slides.length).padStart(2, '0')}</span>
            </div>
          </>
        )}
      </div>

      {/* Scroll Down Cue */}
      <a
        href="#shop-by-categories"
        aria-label="Scroll to Shop by Categories"
        className="hidden md:inline-flex items-center gap-2 absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-cardBorder shadow-md text-[10px] font-bold uppercase tracking-[0.16em] text-brandText hover:border-accent hover:text-accent transition-colors"
      >
        <span>Scroll</span>
        <span className="relative w-1.5 h-3.5 rounded-full border border-brandText/40 overflow-hidden inline-flex justify-center">
          <span className="w-0.5 h-1.5 bg-accent rounded-full animate-scrollLine" />
        </span>
      </a>
    </section>
  );
};
