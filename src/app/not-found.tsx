import Link from 'next/link';
import { ArrowLeft, Compass, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="min-h-[65vh] bg-geometric-pattern flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-cardBorder rounded-[4px] p-8 sm:p-10 text-center shadow-sm">
        <div className="w-12 h-12 rounded-[3px] bg-headerBg text-gold flex items-center justify-center mx-auto mb-5">
          <Compass size={22} />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent mb-2">
          Error 404
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-brandText mb-3">
          We Couldn&apos;t Find That Page
        </h1>
        <p className="text-sm text-brandMuted leading-relaxed mb-7">
          The carpet or page you&apos;re looking for may have moved or been updated. Explore our
          handcrafted collections or return to the homepage.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary text-xs px-5 py-2.5 inline-flex items-center gap-1.5">
            <Home size={14} /> Back to Home
          </Link>
          <Link
            href="/collections/all"
            className="btn-outline text-xs px-5 py-2.5 inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Shop All Carpets
          </Link>
        </div>
      </div>
    </section>
  );
}
