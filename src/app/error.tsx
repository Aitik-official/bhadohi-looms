'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled page error:', error);
  }, [error]);

  return (
    <section className="min-h-[65vh] bg-geometric-pattern flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-cardBorder rounded-[4px] p-8 sm:p-10 text-center shadow-sm">
        <div className="w-12 h-12 rounded-[3px] bg-headerBg text-gold flex items-center justify-center mx-auto mb-5">
          <AlertTriangle size={22} />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent mb-2">
          Unexpected Error
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-brandText mb-3">
          Something Went Wrong
        </h1>
        <p className="text-sm text-brandMuted leading-relaxed mb-7">
          We hit a temporary snag loading this page. Please try again, or head back to our homepage
          to continue browsing Bhadohi Looms.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-primary text-xs px-5 py-2.5 inline-flex items-center gap-1.5"
          >
            <RotateCcw size={14} /> Try Again
          </button>
          <Link
            href="/"
            className="btn-outline text-xs px-5 py-2.5 inline-flex items-center gap-1.5"
          >
            <Home size={14} /> Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
