'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [liftAboveStickyBar, setLiftAboveStickyBar] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
      setLiftAboveStickyBar(Boolean(document.querySelector('[data-sticky-atc]')));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      title="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed ${
        liftAboveStickyBar ? 'bottom-20 sm:bottom-[4.75rem]' : 'bottom-5 sm:bottom-6'
      } right-4 sm:right-6 z-40 print:hidden w-11 h-11 rounded-full bg-white/95 backdrop-blur-sm border border-gold/50 text-brandText shadow-md flex items-center justify-center transition-all duration-300 hover:bg-accent hover:text-white hover:border-accent hover:-translate-y-0.5 hover:shadow-lg active:scale-95 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp size={17} strokeWidth={2} />
    </button>
  );
}
