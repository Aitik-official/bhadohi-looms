'use client';

import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant =
  | 'reveal'
  | 'slideUp'
  | 'pop'
  | 'loomUnroll'
  | 'slideLeft'
  | 'slideRight'
  | 'flipTilt'
  | 'blurRise'
  | 'cascadeSkew'
  | 'diagCorner';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delayMs?: number;
  className?: string;
}

const VARIANT_CLASSES: Record<RevealVariant, string> = {
  reveal: 'animate-cardReveal',
  slideUp: 'animate-slideUpFade',
  pop: 'animate-popIn',
  loomUnroll: 'animate-loomUnroll',
  slideLeft: 'animate-slideLeftIn',
  slideRight: 'animate-slideRightIn',
  flipTilt: 'animate-flipTiltIn',
  blurRise: 'animate-blurRiseIn',
  cascadeSkew: 'animate-cascadeSkewIn',
  diagCorner: 'animate-diagCornerIn',
};

export function ScrollReveal({
  children,
  variant = 'slideUp',
  delayMs = 0,
  className = '',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animClass = VARIANT_CLASSES[variant] || 'animate-slideUpFade';

  return (
    <div
      ref={ref}
      style={visible && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={`${visible ? animClass : 'opacity-0 translate-y-2'} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Thin top scroll-progress hairline driven by actual page scroll position.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent"
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-accent via-gold to-accent will-change-transform transition-transform duration-75 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/**
 * Subtle continuous vertical parallax wrapper driven by element viewport progress.
 */
export function ParallaxFrame({
  children,
  strength = 18,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const centerRatio = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1, Math.min(1, centerRatio));
      setOffset(Number((clamped * strength).toFixed(2)));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div
        className="w-full h-full will-change-transform"
        style={{ transform: `translate3d(0, ${offset}px, 0) scale(1.06)` }}
      >
        {children}
      </div>
    </div>
  );
}

interface AnimatedCountProps {
  value: number;
  durationMs?: number;
  suffix?: string;
}

export function AnimatedCount({ value, durationMs = 750, suffix = '' }: AnimatedCountProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const runCount = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * value));
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setDisplay(value);
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          runCount();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, durationMs]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export function AnimatedTextNumbers({ text }: { text: string }) {
  const match = text.match(/^(.*?)(\d+)(.*)$/);
  if (!match) return <>{text}</>;
  const [, prefix, numStr, suffix] = match;
  return (
    <>
      {prefix}
      <AnimatedCount value={Number(numStr)} durationMs={900} />
      {suffix}
    </>
  );
}
