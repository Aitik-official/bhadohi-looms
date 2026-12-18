import Link from 'next/link';
import { Award, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { ASSETS, DEFAULT_SITE_MEDIA, SiteMediaData } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { SiteMediaModel } from '@/models/SiteMedia';
import { ProductModel } from '@/models/Product';
import { CategoryModel } from '@/models/Category';

export const revalidate = 60;

export default async function AboutPage() {
  let heroImage = DEFAULT_SITE_MEDIA.hero.image;
  let productCount = 18;
  let categoryCount = 6;

  try {
    await connectDB();
    const [media, dbProds, dbCats] = await Promise.all([
      SiteMediaModel.findOne({ key: 'default' }).lean<SiteMediaData | null>(),
      ProductModel.countDocuments(),
      CategoryModel.countDocuments(),
    ]);
    if (media?.hero?.image) heroImage = media.hero.image;
    if (dbProds > 0) productCount = dbProds;
    if (dbCats > 0) categoryCount = dbCats;
  } catch {
    // static fallback
  }

  const craftSteps = [
    {
      step: '01',
      title: 'Natural Yarn Selection',
      desc: 'We source high-grade Himalayan and New Zealand wool, lustrous mulberry silk, and organic jute fibers spun for resilient pile and natural sheen.',
    },
    {
      step: '02',
      title: 'Master Artisan Weaving',
      desc: 'Third-generation weavers in Bhadohi knot and tuft each design on traditional looms with strict attention to border symmetry and knot density.',
    },
    {
      step: '03',
      title: 'Finishing & 30-Day Trial',
      desc: 'Every carpet undergoes herbal washing, hand-shearing, and multi-point inspection before arriving at your doorstep with our 30-day home trial.',
    },
  ];

  const pillars = [
    { icon: <Award size={18} />, value: '100% Artisan', label: 'Hand-Loomed Craft' },
    { icon: <Layers size={18} />, value: `${categoryCount}+ Styles`, label: 'Curated Collections' },
    { icon: <Sparkles size={18} />, value: `${productCount}+ Designs`, label: 'Ready & Custom Sizes' },
    { icon: <ShieldCheck size={18} />, value: '30 Days', label: 'At-Home Trial Guarantee' },
  ];

  return (
    <div className="pb-12">
      {/* Compact Page Banner */}
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <div className="max-w-site mx-auto px-6">
          <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-1">
            Crafted in India&apos;s Carpet Capital
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brandText">
            About Bhadohi Looms
          </h1>
        </div>
      </div>
      <div className="fringe-divider" />

      {/* Heritage Split Showcase */}
      <section className="max-w-site mx-auto px-6 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="flex flex-col gap-4">
            <p className="text-xs font-semibold uppercase tracking-[1.5px] text-accent">
              Our Heritage
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] font-bold leading-tight text-brandText">
              Elegance Underfoot, Woven Across Generations
            </h2>
            <p className="text-sm sm:text-[15px] text-brandMuted leading-relaxed">
              Rooted in Bhadohi — India&apos;s historic heartland of hand-knotted weaving — Bhadohi
              Looms brings museum-grade heirloom carpets and contemporary woven textures straight
              from artisan looms into modern homes.
            </p>
            <p className="text-sm sm:text-[15px] text-brandMuted leading-relaxed">
              Every piece is inspected for knot density, natural fiber integrity, and true color
              harmony, giving your living room, bedroom, or study enduring warmth, acoustics, and
              tactile luxury.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/collections/all" className="btn-primary py-2.5 px-6 text-xs sm:text-sm">
                Shop Our Collection
              </Link>
              <Link href="/pages/contact" className="btn-outline py-2.5 px-6 text-xs sm:text-sm">
                Speak With a Specialist
              </Link>
            </div>
          </div>

          <div className="bg-white border border-gold/40 p-2.5 shadow-sm">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[clamp(290px,calc(100svh-250px),420px)] overflow-hidden bg-cardBg">
              <img
                src={heroImage || ASSETS.fallbackCarpet}
                alt="Handcrafted carpets by Bhadohi Looms"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 bg-brandText/80 backdrop-blur-sm text-white px-3 py-1.5 text-[11px] font-semibold tracking-wide">
                Bhadohi Atelier &bull; Hand-Knotted &amp; Hand-Tufted
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Pillars Strip (Compact) */}
      <section className="max-w-site mx-auto px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {pillars.map((item) => (
            <div
              key={item.label}
              className="bg-white border border-cardBorder p-4 sm:p-5 flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded bg-accent/10 text-accent flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <strong className="block text-base sm:text-lg font-bold text-brandText">
                  {item.value}
                </strong>
                <span className="text-xs text-brandMuted">{item.label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="fringe-divider" />

      {/* Loom-to-Home Craftsmanship Process */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-8 md:py-10">
        <div className="text-center max-w-[620px] mx-auto mb-6">
          <p className="text-xs font-semibold tracking-[1.5px] uppercase text-accent mb-1.5">
            FROM LOOM TO LIVING ROOM
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-brandText">
            How Every Carpet Is Crafted
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {craftSteps.map((s) => (
            <div
              key={s.step}
              className="bg-cardBg border border-cardBorder p-5 sm:p-6 flex flex-col gap-2"
            >
              <span className="font-serif text-2xl font-bold text-accent">{s.step}</span>
              <h3 className="text-lg font-bold text-brandText">{s.title}</h3>
              <p className="text-xs sm:text-[13px] text-brandMuted leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Consultation / Size Guide Callout */}
      <section className="max-w-site mx-auto px-6">
        <div className="bg-geometric-pattern border border-cardBorder p-6 md:p-8 flex items-center justify-between flex-wrap gap-4">
          <div className="max-w-xl">
            <h3 className="text-xl sm:text-2xl font-bold text-brandText mb-1">
              Need a Custom Loom Size or Room Pairing Advice?
            </h3>
            <p className="text-xs sm:text-sm text-brandMuted">
              Use our interactive size recommender or connect directly with our Bhadohi weaving
              team for bespoke dimensions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/pages/size-guide" className="btn-outline py-2.5 px-5 text-xs sm:text-sm">
              Room Size Guide
            </Link>
            <Link href="/pages/contact" className="btn-primary py-2.5 px-5 text-xs sm:text-sm">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
