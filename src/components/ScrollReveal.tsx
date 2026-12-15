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
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animClass = VARIANT_CLASSES[variant] || 'animate-slideUpFade';

  return (
    <div
      ref={ref}
      style={visible && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={`${visible ? animClass : 'opacity-0'} ${className}`}
    >
      {children}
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
