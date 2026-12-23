'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Compass,
  Layers,
  Palette,
  Ruler,
  ShieldCheck,
  Sparkles,
  SwatchBook,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ASSETS, PolicyFaqItem } from '@/data/catalog';
import { optimizeCloudinaryUrl } from '@/lib/catalogQueries';
import { FaqAccordion } from '@/components/FaqAccordion';
import { EnquiryAuthGate } from '@/components/EnquiryAuthGate';

const GALLERY_PIECES = [
  {
    title: 'Ombre & Gradient Weaves',
    subtitle: 'Hand-Tufted New Zealand Wool • Seamless Tonal Fade',
    url: 'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416458/bhadohi-rugs/ombre-green-hand-tufted-wool-rug-1-9dd6cbc7.jpg',
  },
  {
    title: 'Sculpted Round & Organic Shapes',
    subtitle: 'Custom Diameters & Architectural Silhouettes',
    url: 'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416463/bhadohi-rugs/black-sunburst-hand-tufted-indian-wool-round-rug-1-34b7e927.jpg',
  },
  {
    title: 'Heirloom Hand-Knotted Runners',
    subtitle: 'Tailored Lengths for Hallways & Staircases',
    url: 'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416490/bhadohi-rugs/fish-hand-knotted-wool-runner-rug-1-0a2956d3.jpg',
  },
  {
    title: 'Bespoke Botanical & Modern Motifs',
    subtitle: 'Hand-Carved Pile • Match Any Upholstery Palette',
    url: 'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416475/bhadohi-rugs/cera-hand-tufted-indian-wool-rug-1-f62bcc56.jpg',
  },
  {
    title: 'Hand-Knotted Heritage Medallions',
    subtitle: '100+ Knots/Sq.In. • Vegetable & Mineral Dyes',
    url: 'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416508/bhadohi-rugs/awox-hand-knotted-wool-rug-1-ee5eb092.jpg',
  },
  {
    title: 'Textured Flatweave & Handloom',
    subtitle: 'Low-Profile Artisanal Weaves for Dining & Lounges',
    url: 'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416550/bhadohi-rugs/seval-brown-handloom-rug-1-04daaaaf.jpg',
  },
];

const ATELIER_STAGES = [
  {
    step: '01',
    title: 'Consultation & Room Brief',
    tagline: 'Share room measurements, photos, or inspiration',
    summary:
      'Start by telling our Bhadohi weaving consultants about your room layout, seating arrangement, lighting, and daily foot traffic. Send room photos, floor plans, or an existing carpet link you want adapted.',
    deliverables: ['Room Proportion Advice', 'Inspiration & Mood Board Review', 'Exact Dimension Planning'],
    image:
      'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416458/bhadohi-rugs/ombre-green-hand-tufted-wool-rug-1-9dd6cbc7.jpg',
  },
  {
    step: '02',
    title: 'Artwork & Palette Mapping',
    tagline: 'Bespoke CAD sketches & color calibration',
    summary:
      'Our studio designers translate your brief into custom scaled CAD artwork, matching Pantone shades, fabric cuttings, or wall tones. We refine border scale, motif density, and color transitions together.',
    deliverables: ['Scaled CAD Visuals', 'Pattern & Border Scaling', 'Custom Color Matching'],
    image:
      'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416475/bhadohi-rugs/cera-hand-tufted-indian-wool-rug-1-f62bcc56.jpg',
  },
  {
    step: '03',
    title: 'Fiber, Weave & Pile Selection',
    tagline: 'New Zealand wool, mulberry silk, or natural jute',
    summary:
      'Select your preferred loom technique (Hand-Knotted, Hand-Tufted, Handwoven, or Handloom), fiber blend, pile height, and backing finish so the carpet looks luminous and feels right underfoot.',
    deliverables: ['Pure Fiber Blends', 'Custom Pile Height (6–14mm)', 'Optional Yarn Swatch Kit'],
    image:
      'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416508/bhadohi-rugs/awox-hand-knotted-wool-rug-1-ee5eb092.jpg',
  },
  {
    step: '04',
    title: 'Approval & Master Looming',
    tagline: 'Transparent quote & sign-off before weaving begins',
    summary:
      'You receive a clear final cost estimate and design mock-up for sign-off. Nothing enters the loom until you approve every detail—with progress updates from dyeing to hand-shearing and insured delivery.',
    deliverables: ['Final CAD Sign-Off', 'Zero Extra Custom Fee', '6–10 Weeks Insured Delivery'],
    image:
      'https://res.cloudinary.com/rpdxkihi/image/upload/v1797416537/bhadohi-rugs/zofry-hand-tufted-round-rug-1-27743afb.jpg',
  },
];

const SHAPES = [
  { id: 'Rectangle', label: 'Rectangle' },
  { id: 'Round', label: 'Round (Dia)' },
  { id: 'Runner', label: 'Runner' },
  { id: 'Square', label: 'Square' },
  { id: 'Organic / Arch', label: 'Organic / Shaped' },
];

const FIBERS = [
  { id: 'New Zealand Wool', label: 'New Zealand Wool', inrPerSqFt: 850, desc: 'Soft, resilient, stain-resistant' },
  { id: 'NZ Wool & Mulberry Silk', label: 'NZ Wool & Silk', inrPerSqFt: 1150, desc: 'Velvety wool with luminous silk highlights' },
  { id: 'Pure Mulberry Silk', label: 'Pure Mulberry Silk', inrPerSqFt: 1850, desc: 'Ultra-fine collector sheen' },
  { id: 'Natural Jute & Wool', label: 'Natural Jute & Wool', inrPerSqFt: 650, desc: 'Earthy organic texture' },
];

const WEAVES = [
  { id: 'Hand-Knotted', label: 'Hand-Knotted', leadTime: '8–10 weeks', mult: 1.25 },
  { id: 'Hand-Tufted', label: 'Hand-Tufted', leadTime: '5–7 weeks', mult: 1.0 },
  { id: 'Handwoven', label: 'Handwoven / Flatweave', leadTime: '4–6 weeks', mult: 0.85 },
  { id: 'Handloom', label: 'Handloom', leadTime: '4–6 weeks', mult: 0.9 },
];

const PILE_PROFILES = ['Low Profile (6–8mm)', 'Plush Comfort (10–12mm)', 'Sculpted High-Low (8/14mm)'];

const PALETTE_SWATCHES = [
  { name: 'Ivory', hex: '#F6F1E7' },
  { name: 'Oat Beige', hex: '#D8C7AE' },
  { name: 'Terracotta', hex: '#B85D43' },
  { name: 'Sage Green', hex: '#7D9278' },
  { name: 'Indigo Navy', hex: '#263850' },
  { name: 'Charcoal', hex: '#373534' },
  { name: 'Antique Gold', hex: '#C58B38' },
  { name: 'Crimson Rust', hex: '#800D18' },
];

const CUSTOM_FAQS: PolicyFaqItem[] = [
  {
    category: 'Bespoke Process',
    q: 'What is a custom carpet?',
    a: 'A custom or bespoke carpet is a made-to-order carpet tailored to your exact specifications—including dimensions, shape (rectangle, round, runner, or organic), color palette, fiber blend, and weave construction.',
  },
  {
    category: 'Timelines',
    q: 'How long does a custom carpet take to weave and deliver?',
    a: 'Hand-tufted, handwoven, and handloom commissions typically take 4–7 weeks, while intricate high-knot-count hand-knotted heirloom carpets take 8–10 weeks. Our Bhadohi atelier confirms your exact dispatch schedule upon CAD approval.',
  },
  {
    category: 'Design & Samples',
    q: 'Can I get help choosing a design and see a preview before looming?',
    a: 'Yes! Our design team guides you through proportions, palette, and yarn selection, and sends a scaled CAD design mock-up for your approval before a single knot is tied. Yarn/texture swatch samples can also be arranged on request.',
  },
  {
    category: 'Pricing',
    q: 'Is there any extra charge for custom carpets?',
    a: 'No—we do not charge extra customization or design consultation fees. You pay based purely on your carpet’s final square footage, fiber selection, and weave construction.',
  },
  {
    category: 'Catalog Adaptations',
    q: 'Can I customize any carpet design from your ready catalog?',
    a: 'Yes! Pick any carpet from Bhadohi Looms and request custom dimensions (including oversized rooms, runners, or round shapes), subtle color swaps, or border adjustments.',
  },
  {
    category: 'Materials',
    q: 'What materials and weaves can I choose from?',
    a: 'We weave with premium New Zealand highland wool, Indian wool, pure mulberry silk, wool-and-silk blends, organic jute, and cotton across Hand-Knotted, Hand-Tufted, Handwoven, and Handloom constructions.',
  },
];

export function CustomCarpetsClient({
  supportEmail,
  supportPhone,
}: {
  supportEmail: string;
  supportPhone: string;
}) {
  const { formatPrice, customer, customerLoaded, currencies, siteMedia } = useStore();
  const inrRate = currencies.find((c) => c.code === 'INR')?.rateFromUsd || 84;
  const fiberOptions =
    siteMedia.customRugsConfig?.fibers && siteMedia.customRugsConfig.fibers.length > 0
      ? siteMedia.customRugsConfig.fibers
      : FIBERS;
  const weaveOptions =
    siteMedia.customRugsConfig?.weaves && siteMedia.customRugsConfig.weaves.length > 0
      ? siteMedia.customRugsConfig.weaves
      : WEAVES;

  const [galleryIdx, setGalleryIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);

  // Interactive Custom Configurator State
  const [shape, setShape] = useState('Rectangle');
  const [widthFt, setWidthFt] = useState(8);
  const [lengthFt, setLengthFt] = useState(10);
  const [fiberId, setFiberId] = useState(FIBERS[0].id);
  const [weaveId, setWeaveId] = useState(WEAVES[1].id);
  const [pile, setPile] = useState(PILE_PROFILES[1]);
  const [selectedColors, setSelectedColors] = useState<string[]>(['Ivory', 'Oat Beige']);

  // Contact / Quote Request Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [referenceCarpet, setReferenceCarpet] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (customer) {
      setName((prev) => prev || customer.name || '');
      setEmail((prev) => prev || customer.email || '');
      setPhone((prev) => prev || customer.phone || '');
    }
  }, [customer]);

  const effectiveLength = shape === 'Round' || shape === 'Square' ? widthFt : lengthFt;
  const areaSqFt = useMemo(() => {
    if (shape === 'Round') {
      const r = widthFt / 2;
      return Math.max(4, Math.round(Math.PI * r * r));
    }
    return Math.max(4, Math.round(widthFt * effectiveLength));
  }, [shape, widthFt, effectiveLength]);

  const activeFiber = fiberOptions.find((f) => f.id === fiberId) || fiberOptions[0];
  const activeWeave = weaveOptions.find((w) => w.id === weaveId) || weaveOptions[0];

  // StoreContext formatPrice multiplies by active currency rateFromUsd (dynamic INR rate)
  const estimatedInr = Math.round(areaSqFt * activeFiber.inrPerSqFt * activeWeave.mult);
  const estimatedBaseUsd = estimatedInr / inrRate;

  const toggleColor = (cName: string) => {
    setSelectedColors((prev) =>
      prev.includes(cName) ? prev.filter((c) => c !== cName) : [...prev, cName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSubmittedRef(null);

    const specSummary = [
      `[Bespoke Custom Carpet Commission]`,
      `Shape: ${shape}`,
      `Dimensions: ${shape === 'Round' ? `${widthFt} ft Diameter` : `${widthFt}×${effectiveLength} ft`} (${areaSqFt} sq.ft.)`,
      `Fiber: ${activeFiber.label}`,
      `Weave: ${activeWeave.label} (${activeWeave.leadTime})`,
      `Pile: ${pile}`,
      `Palette: ${selectedColors.join(', ') || 'To be discussed'}`,
      `Est. Budget: ₹${estimatedInr.toLocaleString('en-IN')}`,
      phone.trim() ? `Phone: ${phone.trim()}` : '',
      referenceCarpet.trim() ? `Reference Design: ${referenceCarpet.trim()}` : '',
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const [contactRes, customRes] = await Promise.all([
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            message: specSummary,
          }),
        }),
        fetch('/api/custom-size', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: 'bespoke-custom',
            productTitle: `Bespoke ${shape} (${activeFiber.label} • ${activeWeave.label})`,
            widthFt: Number(widthFt),
            lengthFt: Number(effectiveLength),
            estimatedPrice: estimatedBaseUsd,
            customerName: name.trim(),
            customerEmail: email.trim(),
            customerPhone: phone.trim(),
            notes: specSummary.slice(0, 1000),
          }),
        }),
      ]);

      if (!contactRes.ok || !customRes.ok) {
        const failedRes = !contactRes.ok ? contactRes : customRes;
        const d = await failedRes.json().catch(() => ({}));
        setError(d.error || 'Please verify your name, email, phone, and project details.');
        return;
      }

      const customData = await customRes.json().catch(() => ({}));
      setSubmittedRef(customData?.id ? `BL-${String(customData.id).slice(-6).toUpperCase()}` : 'RECEIVED');
      setReferenceCarpet('');
      setNotes('');
    } catch {
      setError('Network error while submitting your custom carpet brief. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeGallery = GALLERY_PIECES[galleryIdx] || GALLERY_PIECES[0];
  const activeStage = ATELIER_STAGES[stageIdx] || ATELIER_STAGES[0];

  return (
    <div className="pb-14">
      {/* 1. Heritage Atelier Split Hero */}
      <section className="bg-geometric-pattern border-b border-cardBorder">
        <div className="max-w-site mx-auto px-4 sm:px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-7 lg:gap-12 items-center">
          <div className="flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[1.8px] text-accent">
              <Sparkles size={14} /> Bhadohi Looms Bespoke Atelier
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-[44px] font-bold text-brandText leading-[1.12]">
              {siteMedia.customRugsConfig?.heroTitle || 'Custom Carpets, Woven to Your Architecture'}
            </h1>
            <p className="text-sm sm:text-[15px] text-brandMuted leading-relaxed max-w-[560px]">
              {siteMedia.customRugsConfig?.heroSubtitle ||
                'Commission a handcrafted carpet tailored to your exact floor plan, color palette, fiber, and weave—loomed by third-generation Bhadohi artisans with zero extra customization fees.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-1">
              {[
                { icon: <SwatchBook size={15} />, label: 'Free CAD Mock-up' },
                { icon: <Ruler size={15} />, label: 'Any Size & Shape' },
                { icon: <ShieldCheck size={15} />, label: 'Zero Extra Fees' },
                { icon: <Truck size={15} />, label: 'Insured Delivery' },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className="bg-white/90 border border-cardBorder px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-brandText"
                >
                  <span className="text-accent shrink-0">{pill.icon}</span>
                  <span>{pill.label}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a href="#commission-form" className="btn-primary py-3 px-6 text-xs sm:text-sm">
                Design Your Custom Carpet
              </a>
              <Link href="/collections/all" className="btn-outline py-3 px-6 text-xs sm:text-sm bg-white/75">
                Browse Ready Catalog
              </Link>
            </div>
          </div>

          {/* Interactive Atelier Gallery Switcher */}
          <div className="bg-white border border-frameBorder p-3.5 shadow-md">
            <div className="relative aspect-[4/3] overflow-hidden bg-cardBg border border-cardBorder">
              <img
                src={optimizeCloudinaryUrl(activeGallery.url, 960)}
                alt={activeGallery.title}
                className="w-full h-full object-cover transition-all duration-500"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                }}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#24130b]/90 via-[#24130b]/45 to-transparent p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9DCC5]">
                  Bespoke Showcase {galleryIdx + 1} / {GALLERY_PIECES.length}
                </span>
                <h2 className="font-serif text-xl font-bold mt-0.5">{activeGallery.title}</h2>
                <p className="text-xs text-white/80">{activeGallery.subtitle}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-2.5">
              {GALLERY_PIECES.map((item, idx) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setGalleryIdx(idx)}
                  className={`aspect-square overflow-hidden border-2 transition-all ${
                    galleryIdx === idx
                      ? 'border-accent scale-[1.03]'
                      : 'border-cardBorder opacity-70 hover:opacity-100'
                  }`}
                  aria-label={`View ${item.title}`}
                >
                  <img
                    src={optimizeCloudinaryUrl(item.url, 240)}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 2. Interactive 4-Stage Bespoke Atelier Timeline */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-8 md:py-12">
        <div className="text-center max-w-[660px] mx-auto mb-7">
          <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-1">
            Loom-to-Living Process
          </p>
          <h2 className="font-serif text-3xl sm:text-[36px] font-bold text-brandText">
            Four Stages From Sketch to Heirloom Loom
          </h2>
          <p className="text-sm text-brandMuted mt-1.5">
            Select each stage below to see how our Bhadohi studio collaborates with you at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {ATELIER_STAGES.map((st, idx) => {
            const active = stageIdx === idx;
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`text-left p-4 border transition-all ${
                  active
                    ? 'bg-headerBg text-white border-headerBg shadow-md'
                    : 'bg-white text-brandText border-cardBorder hover:border-gold'
                }`}
              >
                <span
                  className={`text-[11px] font-bold uppercase tracking-widest block mb-1 ${
                    active ? 'text-gold' : 'text-accent'
                  }`}
                >
                  Stage {st.step}
                </span>
                <strong className="block text-sm sm:text-base font-bold">{st.title}</strong>
                <span
                  className={`block text-xs mt-1 ${
                    active ? 'text-white/80' : 'text-brandMuted'
                  }`}
                >
                  {st.tagline}
                </span>
              </button>
            );
          })}
        </div>

        <div className="bg-cardBg border border-cardBorder p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-6 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-[1.5px] text-accent">
              Stage {activeStage.step} Details
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-brandText mt-1 mb-2.5">
              {activeStage.title}
            </h3>
            <p className="text-sm text-brandMuted leading-relaxed mb-4">{activeStage.summary}</p>
            <div className="flex flex-wrap gap-2">
              {activeStage.deliverables.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1.5 bg-white border border-frameBorder px-3 py-1.5 text-xs font-semibold text-brandText"
                >
                  <CheckCircle2 size={13} className="text-accent" /> {d}
                </span>
              ))}
            </div>
          </div>
          <div className="aspect-[4/3] bg-white border border-frameBorder p-2">
            <img
              src={optimizeCloudinaryUrl(activeStage.image, 760)}
              alt={activeStage.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 3. Interactive Bespoke Configurator & Commission Form */}
      <section id="commission-form" className="max-w-site mx-auto px-4 sm:px-6 py-8 md:py-12">
        <div className="text-center max-w-[680px] mx-auto mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-1">
            Interactive Bespoke Builder
          </p>
          <h2 className="font-serif text-3xl sm:text-[36px] font-bold text-brandText">
            Configure Your Custom Carpet &amp; Request a CAD Quote
          </h2>
          <p className="text-sm text-brandMuted mt-1.5">
            Customize shape, dimensions, fiber, weave, and palette to see an instant studio estimate,
            then send your brief to our Bhadohi weaving team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-7 items-start">
          {/* Left: Interactive Specification Builder */}
          <div className="bg-white border border-cardBorder p-4 sm:p-6 flex flex-col gap-5">
            {/* Shape */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brandText mb-2">
                01. Carpet Shape
              </label>
              <div className="flex flex-wrap gap-2">
                {SHAPES.map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => setShape(sh.id)}
                    className={`px-3.5 py-2 border text-xs font-semibold transition-colors ${
                      shape === sh.id
                        ? 'bg-headerBg text-white border-headerBg'
                        : 'bg-pageBg text-brandText border-frameBorder hover:border-accent'
                    }`}
                  >
                    {sh.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dimensions */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-brandText">
                  02. Exact Dimensions (Feet)
                </label>
                <span className="text-xs font-semibold text-accent">
                  Total Area: {areaSqFt} sq. ft.
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-pageBg border border-cardBorder p-3.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{shape === 'Round' ? 'Diameter (ft)' : 'Width (ft)'}</span>
                    <strong>{widthFt} ft</strong>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={24}
                    value={widthFt}
                    onChange={(e) => setWidthFt(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={widthFt}
                    onChange={(e) => setWidthFt(Math.max(2, Math.min(30, Number(e.target.value) || 2)))}
                    className="mt-1.5 w-full p-2 border border-frameBorder bg-white text-xs"
                  />
                </div>
                {shape !== 'Round' && shape !== 'Square' ? (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>Length (ft)</span>
                      <strong>{lengthFt} ft</strong>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={30}
                      value={lengthFt}
                      onChange={(e) => setLengthFt(Number(e.target.value))}
                      className="w-full accent-accent"
                    />
                    <input
                      type="number"
                      min={2}
                      max={40}
                      value={lengthFt}
                      onChange={(e) =>
                        setLengthFt(Math.max(2, Math.min(40, Number(e.target.value) || 2)))
                      }
                      className="mt-1.5 w-full p-2 border border-frameBorder bg-white text-xs"
                    />
                  </div>
                ) : (
                  <div className="flex items-center text-xs text-brandMuted">
                    {shape === 'Round'
                      ? `Circular ${widthFt} ft diameter carpet (${areaSqFt} sq. ft.)`
                      : `Square ${widthFt}×${widthFt} ft carpet (${areaSqFt} sq. ft.)`}
                  </div>
                )}
              </div>
            </div>

            {/* Fiber / Material */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brandText mb-2">
                03. Fiber &amp; Material
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {fiberOptions.map((fb) => (
                  <button
                    key={fb.id}
                    type="button"
                    onClick={() => setFiberId(fb.id)}
                    className={`text-left p-3 border transition-all ${
                      fiberId === fb.id
                        ? 'bg-cardBg border-accent'
                        : 'bg-white border-frameBorder hover:border-gold'
                    }`}
                  >
                    <div className="flex justify-between items-baseline gap-2">
                      <strong className="text-xs sm:text-[13px] text-brandText">{fb.label}</strong>
                      <span className="text-[11px] font-semibold text-accent">
                        ₹{fb.inrPerSqFt}/sqft
                      </span>
                    </div>
                    <span className="block text-[11px] text-brandMuted mt-0.5">{fb.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Weave & Pile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brandText mb-2">
                  04. Weave Construction
                </label>
                <div className="flex flex-col gap-1.5">
                  {weaveOptions.map((wv) => (
                    <button
                      key={wv.id}
                      type="button"
                      onClick={() => setWeaveId(wv.id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 border text-xs ${
                        weaveId === wv.id
                          ? 'bg-headerBg text-white border-headerBg font-semibold'
                          : 'bg-white border-frameBorder text-brandText'
                      }`}
                    >
                      <span>{wv.label}</span>
                      <span className={weaveId === wv.id ? 'text-[#E9DCC5]' : 'text-brandMuted'}>
                        {wv.leadTime}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brandText mb-2">
                  05. Pile Profile
                </label>
                <div className="flex flex-col gap-1.5">
                  {PILE_PROFILES.map((pl) => (
                    <button
                      key={pl}
                      type="button"
                      onClick={() => setPile(pl)}
                      className={`text-left px-3 py-2 border text-xs ${
                        pile === pl
                          ? 'bg-headerBg text-white border-headerBg font-semibold'
                          : 'bg-white border-frameBorder text-brandText'
                      }`}
                    >
                      {pl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Color Palette */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brandText mb-2">
                06. Preferred Palette ({selectedColors.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {PALETTE_SWATCHES.map((sw) => {
                  const active = selectedColors.includes(sw.name);
                  return (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() => toggleColor(sw.name)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 border text-xs transition-all ${
                        active
                          ? 'border-accent bg-cardBg font-bold'
                          : 'border-frameBorder bg-white hover:border-gold'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span>{sw.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Estimate Summary + Commission Request Form */}
          <div className="flex flex-col gap-5">
            <div className="bg-headerBg text-white p-5 sm:p-6 border border-gold/40 shadow-lg">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold block">
                Live Atelier Estimate
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-2 sm:gap-3 mt-1.5 pb-3 border-b border-white/15">
                <strong className="font-serif text-2xl sm:text-4xl font-bold text-white">
                  {formatPrice(estimatedBaseUsd)}
                </strong>
                <span className="text-xs text-[#E9DCC5]">{activeWeave.leadTime}</span>
              </div>
              <dl className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs mt-3.5 text-white/85">
                <div>
                  <dt className="text-white/55">Shape &amp; Size</dt>
                  <dd className="font-semibold">
                    {shape === 'Round' ? `${widthFt} ft Dia` : `${widthFt}×${effectiveLength} ft`} ({areaSqFt} sqft)
                  </dd>
                </div>
                <div>
                  <dt className="text-white/55">Fiber &amp; Weave</dt>
                  <dd className="font-semibold">
                    {activeFiber.label} • {activeWeave.label}
                  </dd>
                </div>
                <div>
                  <dt className="text-white/55">Pile Profile</dt>
                  <dd className="font-semibold">{pile}</dd>
                </div>
                <div>
                  <dt className="text-white/55">Customization Fee</dt>
                  <dd className="font-semibold text-[#E9DCC5]">FREE (₹0)</dd>
                </div>
              </dl>
            </div>

            {!customerLoaded ? (
              <div className="bg-white border border-cardBorder p-6 text-center text-xs text-brandMuted">
                Checking account session...
              </div>
            ) : !customer ? (
              <EnquiryAuthGate
                redirectPath="/pages/custom-carpets"
                title="Sign In or Create an Account to Request a Bespoke Quote"
                description="Sign in or sign up before sending your custom carpet commission brief so we can save your email and phone contact details and share CAD previews inside your account."
              />
            ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-cardBorder p-5 sm:p-6 flex flex-col gap-3.5"
            >
              <div>
                <h3 className="font-serif text-2xl font-bold text-brandText">
                  Let&apos;s Make Your Carpet
                </h3>
                <p className="text-xs text-brandMuted mt-0.5">
                  Send your configuration to receive scaled CAD mock-ups &amp; exact pricing within 24 hours.
                </p>
              </div>

              {submittedRef && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs leading-relaxed">
                  <strong>Commission Brief Received ({submittedRef})!</strong> Our Bhadohi design
                  team will send your CAD mock-up and consultation details shortly.
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full p-2.5 border border-frameBorder text-sm bg-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full p-2.5 border border-frameBorder text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="w-full p-2.5 border border-frameBorder text-sm bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Reference Catalog Carpet or Mood-Board Link (Optional)
                </label>
                <input
                  type="text"
                  value={referenceCarpet}
                  onChange={(e) => setReferenceCarpet(e.target.value)}
                  placeholder="e.g. Ombre Green Hand Tufted Wool Carpet"
                  className="w-full p-2.5 border border-frameBorder text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Design &amp; Room Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us about your furniture tones, border preference, or swatch request..."
                  className="w-full p-2.5 border border-frameBorder text-sm bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3 text-sm"
              >
                {submitting ? 'Submitting Commission Brief...' : 'Request Free CAD Preview & Quote'}
              </button>
              <p className="text-[11px] text-brandMuted text-center">
                Or reach our atelier directly at{' '}
                <a href={`mailto:${supportEmail}`} className="text-accent underline">
                  {supportEmail}
                </a>{' '}
                &bull; {supportPhone}
              </p>
            </form>
            )}
          </div>
        </div>
      </section>

      <div className="fringe-divider" />

      {/* 4. Why Commission Custom & Materials */}
      <section className="max-w-site mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              icon: <Ruler size={18} />,
              title: 'Exact Room Scale',
              desc: 'No awkward gaps or curled corners—tailored to your sofa span, dining table, or alcove.',
            },
            {
              icon: <Palette size={18} />,
              title: 'True Shade Matching',
              desc: 'Custom-dyed wool and silk yarns calibrated to your curtains, timber, and marble.',
            },
            {
              icon: <Layers size={18} />,
              title: 'Heritage Loom Choice',
              desc: 'Choose 100+ knot heirloom hand-knotted carpets, plush hand-tufted, or crisp flatweaves.',
            },
            {
              icon: <Compass size={18} />,
              title: 'Zero Custom Surcharge',
              desc: 'Free CAD artwork, consultation, and transparent per-square-foot loom pricing.',
            },
          ].map((b) => (
            <div key={b.title} className="bg-cardBg border border-cardBorder p-5">
              <div className="w-9 h-9 bg-white border border-frameBorder flex items-center justify-center text-accent mb-3">
                {b.icon}
              </div>
              <h3 className="font-serif text-xl font-bold text-brandText mb-1">{b.title}</h3>
              <p className="text-xs text-brandMuted leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>

        {/* 5. FAQs */}
        <div className="max-w-[880px] mx-auto">
          <div className="text-center mb-6">
            <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-1">
              Questions &amp; Answers
            </p>
            <h2 className="font-serif text-3xl font-bold text-brandText">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqAccordion items={CUSTOM_FAQS} />
        </div>
      </section>
    </div>
  );
}
