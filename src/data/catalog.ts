export interface CategoryItem {
  id: string;
  title: string;
  slug: string;
  count: number;
  image: string;
  navbarAlias?: string;
  description?: string;
  showInNavbar?: boolean;
  showOnHome?: boolean;
  homeOrder?: number;
  parentSlug?: string;
}

export interface SizeVariant {
  label: string;
  price: number;
  compareAtPrice?: number;
}

export interface ProductItem {
  id: string;
  slug: string;
  title: string;
  vendor: string;
  category: string;
  categorySlug: string;
  categorySlugs?: string[];
  tags?: string[];
  size: string;
  sizes?: SizeVariant[];
  material?: string;
  weave?: string;
  room?: string;
  psft?: string;
  texture?: string;
  pileThickness?: string;
  careInstructions?: string;
  shippingDetails?: string;
  additionalInfo?: string;
  highlights?: string[];
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  inStock: boolean;
  stockQty?: number;
  lowStockThreshold?: number;
  colors: string[];
  rating: number;
  reviewCount: number;
  soldLast24h: number;
  viewingNow: number;
  image: string;
  flatLayImage?: string;
  macroImage?: string;
  gallery: string[];
  description: string[];
  isFeatured?: boolean;
  isTrending?: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  comments: number;
  tag: string;
  author?: string;
  readTime?: string;
  keyTakeaways?: string[];
  excerpt: string;
  image: string;
  content: string[];
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  quote: string;
  avatar: string;
}

export const ASSETS = {
  logoWhite: '/logo.svg',
  heroBanner: 'https://carpet-haven.myshopify.com/cdn/shop/files/hero-banner.png?v=1732360326',
  fallbackCarpet:
    'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=900&q=80',
};

export const CATEGORIES: CategoryItem[] = [
  { id: 'cat-style', title: 'Style', slug: 'style', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 0, parentSlug: '' },
  { id: 'cat-traditional', title: 'Traditional', slug: 'traditional-rugs', count: 41, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 1, parentSlug: 'style' },
  { id: 'cat-modern', title: 'Modern', slug: 'modern-rugs', count: 153, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 2, parentSlug: 'style' },
  { id: 'cat-contemporary', title: 'Contemporary', slug: 'contemporary-rugs', count: 59, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 3, parentSlug: 'style' },
  { id: 'cat-abstract', title: 'Abstract', slug: 'abstract-rugs', count: 31, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 4, parentSlug: 'style' },
  { id: 'cat-minimalist', title: 'Minimalist', slug: 'minimalist-rugs', count: 70, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 5, parentSlug: 'style' },
  { id: 'cat-neutral', title: 'Neutral', slug: 'neutral-rugs', count: 33, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 6, parentSlug: 'style' },
  { id: 'cat-ombre', title: 'Ombre', slug: 'ombre-rugs', count: 10, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 7, parentSlug: 'style' },
  { id: 'cat-room', title: 'Room', slug: 'room', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 8, parentSlug: '' },
  { id: 'cat-living-room', title: 'Living Room', slug: 'living-room-rugs', count: 298, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 9, parentSlug: 'room' },
  { id: 'cat-bedroom', title: 'Bedroom', slug: 'bedroom-rugs', count: 269, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 10, parentSlug: 'room' },
  { id: 'cat-dining-room', title: 'Dining Room', slug: 'dining-room-rugs', count: 74, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 11, parentSlug: 'room' },
  { id: 'cat-hallway', title: 'Hallway & Entryway', slug: 'hallway-entryway-rugs', count: 18, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 12, parentSlug: 'room' },
  { id: 'cat-construction', title: 'Construction', slug: 'construction', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 13, parentSlug: '' },
  { id: 'cat-hand-knotted', title: 'Hand Knotted', slug: 'hand-knotted-rugs', count: 53, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 14, parentSlug: 'construction' },
  { id: 'cat-hand-tufted', title: 'Hand Tufted', slug: 'hand-tufted-rugs', count: 234, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 15, parentSlug: 'construction' },
  { id: 'cat-hand-woven', title: 'Hand Woven', slug: 'hand-woven-rugs', count: 24, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 16, parentSlug: 'construction' },
  { id: 'cat-handloom', title: 'Handloom', slug: 'handloom-rugs', count: 10, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 17, parentSlug: 'construction' },
  { id: 'cat-material', title: 'Material', slug: 'material', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 18, parentSlug: '' },
  { id: 'cat-wool', title: 'Wool', slug: 'wool-rugs', count: 240, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 19, parentSlug: 'material' },
  { id: 'cat-silk', title: 'Silk', slug: 'silk-rugs', count: 35, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 20, parentSlug: 'material' },
  { id: 'cat-jute', title: 'Jute', slug: 'jute-rugs', count: 18, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 21, parentSlug: 'material' },
  { id: 'cat-size', title: 'Size', slug: 'size', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 22, parentSlug: '' },
  { id: 'cat-4x6', title: '4x6 ft Rugs', slug: '4x6-ft-rugs', count: 282, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 23, parentSlug: 'size' },
  { id: 'cat-5x8', title: '5x8 ft Rugs', slug: '5x8-ft-rugs', count: 300, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 24, parentSlug: 'size' },
  { id: 'cat-6x9', title: '6x9 ft Rugs', slug: '6x9-ft-rugs', count: 300, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 25, parentSlug: 'size' },
  { id: 'cat-8x10', title: '8x10 ft Rugs', slug: '8x10-ft-rugs', count: 301, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 26, parentSlug: 'size' },
  { id: 'cat-9x12', title: '9x12 ft Rugs', slug: '9x12-ft-rugs', count: 301, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 27, parentSlug: 'size' },
  { id: 'cat-10x14', title: '10x14 ft Rugs', slug: '10x14-ft-rugs', count: 206, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 28, parentSlug: 'size' },
  { id: 'cat-area-rugs', title: 'Area Rugs', slug: 'area-rugs', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 29, parentSlug: '' },
  { id: 'cat-bestseller', title: 'Bestseller', slug: 'best-seller', count: 97, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 30, parentSlug: 'area-rugs' },
  { id: 'cat-runners', title: 'Runners', slug: 'runner-rugs', count: 7, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 31, parentSlug: 'area-rugs' },
  { id: 'cat-premium', title: 'Premium Rugs', slug: 'premium-rugs', count: 80, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 32, parentSlug: 'area-rugs' },
  { id: 'cat-round', title: 'Round Rugs', slug: 'round-rugs', count: 14, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 33, parentSlug: 'area-rugs' },
  { id: 'cat-shaped', title: 'Shaped Rugs', slug: 'shaped-rugs', count: 39, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 34, parentSlug: 'area-rugs' },
  { id: 'cat-view-all', title: 'View All Rugs', slug: 'all', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 35, parentSlug: 'area-rugs' },
];

const IMG_BASE = 'https://carpet-haven.myshopify.com/cdn/shop/files';
const RUG_PHOTOS = [
  `${IMG_BASE}/product-16.png`,
  'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1575414003591-ece8d0416c7a?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
];

export const RUG_PAD_PRICE = 45;
export const TEXTURE_SWATCH_PRICE = 15;
export const PKR_PER_USD = 278;

export interface CommerceConfig {
  shippingFeeInr: number;
  freeShippingThresholdInr: number;
  deliveryWindowText: string;
  codFeeInr: number;
  codEnabled: boolean;
  upiEnabled: boolean;
  cardEnabled: boolean;
  rugPadPriceInr: number;
  textureSwatchPriceInr: number;
  gstRatePercent: number;
  storeGstin: string;
  requireReviewApproval: boolean;
}

export const DEFAULT_COMMERCE_CONFIG: CommerceConfig = {
  shippingFeeInr: 0,
  freeShippingThresholdInr: 0,
  deliveryWindowText: '4–6 business days (insured express)',
  codFeeInr: 50,
  codEnabled: true,
  upiEnabled: true,
  cardEnabled: true,
  rugPadPriceInr: 3780,
  textureSwatchPriceInr: 1260,
  gstRatePercent: 0,
  storeGstin: '',
  requireReviewApproval: false,
};

export interface CurrencyOption {
  code: string;
  label: string;
  symbol: string;
  rateFromUsd: number;
}

export interface LanguageOption {
  code: string;
  label: string;
}

export const DEFAULT_CURRENCIES: CurrencyOption[] = [
  { code: 'INR', label: 'India (INR ₹)', symbol: '₹', rateFromUsd: 84 },
  { code: 'USD', label: 'United States (USD $)', symbol: '$', rateFromUsd: 1 },
  { code: 'EUR', label: 'Europe (EUR €)', symbol: '€', rateFromUsd: 0.92 },
  { code: 'GBP', label: 'United Kingdom (GBP £)', symbol: '£', rateFromUsd: 0.79 },
  { code: 'AED', label: 'UAE (AED د.إ)', symbol: 'AED ', rateFromUsd: 3.67 },
];

export const DEFAULT_LANGUAGES: LanguageOption[] = [
  { code: 'EN', label: 'English' },
  { code: 'HI', label: 'Hindi' },
];

export interface PolicyHighlightItem {
  title: string;
  desc: string;
}

export interface PolicySectionItem {
  label: string;
  detail: string;
}

export interface PolicyFaqItem {
  category: string;
  q: string;
  a: string;
}

export interface PolicyItem {
  slug: string;
  label: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  content: string;
  enabled: boolean;
  highlights?: PolicyHighlightItem[];
  sectionHeading?: string;
  sectionItems?: PolicySectionItem[];
  faqItems?: PolicyFaqItem[];
}

export const DEFAULT_POLICIES: PolicyItem[] = [
  {
    slug: 'shipping',
    label: 'Shipping Policy',
    eyebrow: 'Dispatch & Insured Delivery',
    title: 'Shipping Policy',
    subtitle:
      'Free insured delivery across India on ready-to-ship carpets, packaged in protective moisture-proof wrapping.',
    content:
      'All ready-to-ship carpets are dispatched within 24–48 hours, rolled in moisture-resistant protective wrapping, and delivered insured within 4–6 business days.\n\nCustom-size looms are woven to order; our master weavers confirm lead times within 24 hours of your request.',
    enabled: true,
    highlights: [
      {
        title: '24–48h Dispatch',
        desc: 'In-stock rugs are rolled, inspected, and handed over to courier within 2 business days.',
      },
      {
        title: '4–6 Business Days',
        desc: 'Doorstep insured delivery with live tracking via Order Tracking.',
      },
      {
        title: 'Protective Packaging',
        desc: 'Dual-layer heavy woven & moisture-sealed roll keeps pile and fringes pristine.',
      },
    ],
    sectionHeading: 'Delivery Schedule & Packaging Standards',
    sectionItems: [
      {
        label: 'Ready-to-Ship Rugs',
        detail:
          'Orders placed before 2:00 PM IST are dispatched within 24–48 hours with free Pan-India insured shipping.',
      },
      {
        label: 'Custom Loom Orders',
        detail:
          'Hand-knotted and hand-tufted bespoke dimensions take 3–6 weeks to weave; our Bhadohi team confirms exact dispatch dates within 24 hours.',
      },
      {
        label: 'Order Tracking',
        detail:
          'Once dispatched, track real-time courier status anytime from our Track Order page using your Order ID and email.',
      },
    ],
  },
  {
    slug: 'returns',
    label: 'Returns & 30-Day Trial',
    eyebrow: 'Risk-Free Home Trial',
    title: 'Returns & 30-Day Home Trial',
    subtitle:
      'Live with your carpet for 30 days at home. Need a different size or weave? Request a complimentary pickup.',
    content:
      "Try your carpet at home for 30 days. If the weave, tone, or size doesn't fit your space, request a free pickup for a full refund or exchange.\n\nReturned carpets must be unused, unwashed, and in original protective packaging. Custom commissioned sizes are eligible for exchange or store credit.",
    enabled: true,
    highlights: [
      {
        title: '30-Day Home Trial',
        desc: 'Test color, texture, and scale naturally in your room lighting for 30 days.',
      },
      {
        title: 'Free Pickup & Exchange',
        desc: 'Zero return pickup charges on standard ready-to-ship sizes.',
      },
      {
        title: 'Prompt Refund',
        desc: 'Refunds are initiated within 3–5 business days after doorstep pickup inspection.',
      },
    ],
    sectionHeading: 'How to Request a Return or Exchange',
    sectionItems: [
      {
        label: 'Step 1 — Contact Concierge',
        detail: 'Share your Order ID through Contact Us or email us within 30 days of delivery.',
      },
      {
        label: 'Step 2 — Condition Check',
        detail:
          'Carpets must be unused, unwashed, stain-free, and rolled cleanly in protective wrapping.',
      },
      {
        label: 'Step 3 — Custom Sizes',
        detail:
          'Custom-commissioned loom sizes are woven to your measurements and qualify for store credit or dimension exchange.',
      },
    ],
  },
  {
    slug: 'faqs',
    label: "FAQ's",
    eyebrow: 'Help Center',
    title: 'Frequently Asked Questions',
    subtitle:
      'Instant answers on insured delivery, our 30-day home trial, bespoke loom sizes, and pure wool care.',
    content: '',
    enabled: true,
    highlights: [
      {
        title: 'Delivery & Trial',
        desc: '4–6 business day insured shipping and 30-day risk-free home returns.',
      },
      {
        title: 'Bespoke Sizing',
        desc: 'Order custom dimensions directly from any carpet detail page.',
      },
      {
        title: 'Wool & Silk Care',
        desc: 'Simple suction-only maintenance keeps hand-knotted pile lush for decades.',
      },
    ],
    faqItems: [
      {
        category: 'Delivery & Trial',
        q: 'How long does carpet delivery take?',
        a: 'Ready-to-ship carpets are dispatched within 24–48 hours in moisture-resistant protective wrapping and arrive insured within 4–6 business days across India.',
      },
      {
        category: 'Delivery & Trial',
        q: 'How does the 30-day at-home trial work?',
        a: 'Place the carpet in your space for up to 30 days. If the scale, weave, or tone is not right, request a free return pickup through Contact Us for a full refund or size exchange.',
      },
      {
        category: 'Delivery & Trial',
        q: 'Are there extra charges for shipping or pickup?',
        a: 'Standard insured shipping and 30-day return pickups for ready-to-ship carpets are completely free.',
      },
      {
        category: 'Custom Looms',
        q: 'Do you weave custom carpet dimensions?',
        a: 'Yes. On any product page, click "Calculate Custom Size" to enter your exact room width and length in feet and submit a bespoke weaving request to our Bhadohi master weavers.',
      },
      {
        category: 'Custom Looms',
        q: 'Can I return a custom-commissioned carpet?',
        a: 'Custom-woven dimensions are crafted exclusively to your floor plan, so they are eligible for seamless exchange or store credit rather than cash refunds.',
      },
      {
        category: 'Material & Care',
        q: 'How do I care for a hand-knotted wool or silk carpet?',
        a: 'Vacuum weekly using suction only (avoid rotating beater bars), blot liquid spills promptly with a clean white cotton cloth, and rotate your carpet every 6 months for even wear.',
      },
      {
        category: 'Material & Care',
        q: 'Why is there slight fuzz when unpacking a new wool carpet?',
        a: 'Loose surface fibers during the first few weeks are completely normal for authentic hand-knotted pure wool and subside quickly after gentle vacuuming.',
      },
      {
        category: 'Orders & Payments',
        q: 'What payment methods do you accept?',
        a: 'We accept UPI, RuPay, major credit/debit cards, Apple Pay, and Cash on Delivery (COD) depending on your location. You can also apply discount codes such as WELCOME10 in the cart.',
      },
      {
        category: 'Orders & Payments',
        q: 'How can I track my order after checkout?',
        a: 'Visit the Track Order page in the footer or header using your registered Order ID and email address to see real-time confirmation, dispatch, and delivery status.',
      },
    ],
  },
  {
    slug: 'privacy',
    label: 'Privacy Policy',
    eyebrow: 'Data Protection & Trust',
    title: 'Privacy Policy',
    subtitle:
      'We respect your privacy and collect only what is needed to craft, ship, and support your carpet orders.',
    content:
      'Bhadohi Looms collects only the information needed to process orders, save your wishlist and addresses, and respond to custom-size inquiries.\n\nWe never sell personal data to third parties. Session cookies are HTTP-only and used strictly for authentication and cart continuity.',
    enabled: false,
    highlights: [
      {
        title: 'HTTP-Only Sessions',
        desc: 'Authentication cookies are encrypted and strictly HTTP-only for account safety.',
      },
      {
        title: 'Minimal Collection',
        desc: 'Only shipping addresses, order history, wishlist items, and support requests are stored.',
      },
      {
        title: 'Zero Data Selling',
        desc: 'We never sell, rent, or trade personal customer information with third parties.',
      },
    ],
    sectionHeading: 'Information Practices & Your Rights',
    sectionItems: [
      {
        label: 'Account & Checkout Data',
        detail:
          'Used solely to fulfill orders, remember saved delivery addresses, sync wishlists, and send status updates.',
      },
      {
        label: 'Payment Privacy',
        detail: 'Bhadohi Looms never stores raw card numbers or UPI PINs in its catalog database.',
      },
      {
        label: 'Data Requests',
        detail:
          'You may request profile updates, newsletter opt-out, or account deletion anytime via Contact Us.',
      },
    ],
  },
  {
    slug: 'terms',
    label: 'Terms & Conditions',
    eyebrow: 'Storefront Agreement',
    title: 'Terms & Conditions',
    subtitle:
      'Clear terms covering order fulfillment, authentic hand-crafted variations, pricing, and trial guarantees.',
    content:
      'By placing an order with Bhadohi Looms, you agree to our 30-day return policy, insured shipping terms, and natural-fiber care guidelines.\n\nHand-knotted carpets may exhibit subtle artisanal variations in knot density and natural dye tone, which are hallmarks of authentic craftsmanship.',
    enabled: false,
    highlights: [
      {
        title: 'Authentic Craft',
        desc: 'Hand-knotted weaves carry subtle artisanal character in tone and knot tension.',
      },
      {
        title: 'Transparent Pricing',
        desc: 'Taxes, discounts, and currency conversions are confirmed cleanly before checkout.',
      },
      {
        title: 'Insured Transit',
        desc: 'Every shipment remains covered by Bhadohi Looms until signed doorstep delivery.',
      },
    ],
    sectionHeading: 'Key Order & Craftsmanship Terms',
    sectionItems: [
      {
        label: 'Handcrafted Tolerance',
        detail:
          'Natural wool and silk dye lots and hand-knotted weaving can exhibit slight artisanal dimension variance within 2–3%.',
      },
      {
        label: 'Pricing & Promotions',
        detail:
          'Coupon codes apply prior to order confirmation and cannot be combined unless stated otherwise.',
      },
      {
        label: 'Governing Care Guidelines',
        detail:
          'Following our natural-fiber care steps preserves warranty and 30-day trial eligibility.',
      },
    ],
  },
];

export function mergePoliciesWithDefaults(dbPolicies?: Partial<PolicyItem>[]): PolicyItem[] {
  if (!Array.isArray(dbPolicies) || dbPolicies.length === 0) {
    return DEFAULT_POLICIES;
  }
  return DEFAULT_POLICIES.map((def) => {
    const saved = dbPolicies.find((p) => p.slug === def.slug);
    if (!saved) return def;
    return {
      ...def,
      ...saved,
      label: saved.label?.trim() ? saved.label : def.label,
      title: saved.title?.trim() ? saved.title : def.title,
      eyebrow: saved.eyebrow !== undefined ? saved.eyebrow : def.eyebrow,
      subtitle: saved.subtitle !== undefined ? saved.subtitle : def.subtitle,
      highlights: Array.isArray(saved.highlights) ? saved.highlights : def.highlights,
      sectionHeading:
        saved.sectionHeading !== undefined ? saved.sectionHeading : def.sectionHeading,
      sectionItems: Array.isArray(saved.sectionItems) ? saved.sectionItems : def.sectionItems,
      faqItems: Array.isArray(saved.faqItems) ? saved.faqItems : def.faqItems,
    };
  });
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  image: string;
}

export interface SectionCmsConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  tabSlugs?: string[];
}

export interface SiteMediaData {
  announcementText?: string;
  categorySectionTitle?: string;
  categorySectionHighlight?: string;
  hero: {
    eyebrow: string;
    headline: string;
    image: string;
  };
  heroSlides?: HeroSlide[];
  featuredSection?: SectionCmsConfig;
  trendingSection?: SectionCmsConfig;
  testimonialsSection?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: TestimonialItem[];
  };
  blogsSection?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    maxCount: number;
  };
  offer: {
    eyebrow: string;
    title: string;
    subtitle: string;
    image: string;
    offerEndAt?: string;
    ctaLabel?: string;
    ctaLink?: string;
  };
  promoBanners: {
    id: string;
    eyebrow: string;
    title: string;
    link: string;
    image: string;
    ctaLabel?: string;
  }[];
  branding?: {
    brandName?: string;
    tagline?: string;
    logoUrl?: string;
    faviconUrl?: string;
    seoTitle?: string;
    seoDescription?: string;
  };
  heroCtas?: {
    primaryLabel?: string;
    primaryLink?: string;
    secondaryLabel?: string;
    secondaryLink?: string;
  };
  whyChooseUsSection?: {
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    items?: { title: string; desc: string }[];
  };
  marqueeItems?: string[];
  quickLinks?: { label: string; href: string }[];
  aboutPage?: {
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    heading?: string;
    body1?: string;
    body2?: string;
    imageBadge?: string;
    ctaTitle?: string;
    ctaBody?: string;
  };
  customRugsConfig?: {
    heroTitle?: string;
    heroSubtitle?: string;
    fibers?: { id: string; label: string; inrPerSqFt: number; desc: string }[];
    weaves?: { id: string; label: string; mult: number; leadTime: string }[];
  };
  contactConfig?: {
    supportHours?: string;
    topics?: string[];
  };
  sizeGuideConfig?: {
    goldenRule?: string;
  };
  footer?: {
    description: string;
    phone: string;
    email: string;
    address?: string;
    copyright: string;
    linkedin: string;
    instagram: string;
    facebook: string;
    twitter: string;
  };
}

export const DEFAULT_FOOTER = {
  description:
    'Discover our curated collection of hand-knotted wool, vintage Persian, and modern luxury carpets crafted to elevate every room in your home.',
  phone: '+91 98765 43210',
  email: 'support@bhadohilooms.in',
  address: 'Carpet City Industrial Estate, Bhadohi, Uttar Pradesh 221401, India',
  copyright: '© 2026 Bhadohi Looms. All Rights Reserved.',
  linkedin: '#linkedin',
  instagram: '#instagram',
  facebook: '#facebook',
  twitter: '#twitter',
};

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-1',
    name: 'Kyle Davis',
    role: 'Customer',
    rating: 5,
    quote:
      'The craftsmanship and texture of our hand-knotted wool carpet exceeded every expectation. It completely transformed our living room.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 't-2',
    name: 'Charlie Quitzon',
    role: 'Customer',
    rating: 5,
    quote:
      'Fast delivery, rich natural colors, and zero shedding. Ordering our custom 8x10 rug online was effortless from start to finish.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 't-3',
    name: 'Kristina Grimess',
    role: 'Customer',
    rating: 5,
    quote:
      'True heirloom quality. The detail in the border and the softness underfoot make it feel like a gallery piece in our home.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
  },
];

export const DEFAULT_SITE_MEDIA: SiteMediaData = {
  announcementText: 'Express delivery and free returns within 30 days',
  categorySectionTitle: 'Shop By',
  categorySectionHighlight: 'Categories',
  hero: {
    eyebrow: 'Luxury Underfoot Elegance',
    headline: 'Transform Your Space with Exquisite Carpets',
    image: ASSETS.heroBanner,
  },
  heroSlides: [
    {
      id: 'hero-1',
      eyebrow: 'Luxury Underfoot Elegance',
      headline: 'Transform Your Space with Exquisite Carpets',
      image: ASSETS.heroBanner,
    },
    {
      id: 'hero-2',
      eyebrow: 'Hand-Knotted in Bhadohi',
      headline: 'Timeless Persian & Silk Craftsmanship',
      image: RUG_PHOTOS[1],
    },
    {
      id: 'hero-3',
      eyebrow: 'Artisanal Pure Wool',
      headline: 'Woven for Comfort, Built for Generations',
      image: RUG_PHOTOS[4],
    },
  ],
  featuredSection: {
    eyebrow: 'FEATURE PRODUCTS',
    title: 'Exclusive Carpet Designs',
    subtitle:
      'Discover our curated selection of premium carpets, designed to elevate your space with style and comfort..',
    tabSlugs: ['modern-rugs', 'traditional-rugs', 'wool-rugs'],
    ctaLabel: 'See All Products',
    ctaLink: '/collections/all',
  },
  trendingSection: {
    eyebrow: 'TRENDING PRODUCTS',
    title: 'Top-Selling Carpets',
    subtitle:
      'Discover our curated selection of premium carpets, designed to elevate your space with style and comfort..',
    ctaLabel: 'See All Products',
    ctaLink: '/collections/all',
  },
  testimonialsSection: {
    eyebrow: 'WHY CHOOSE US',
    title: 'Feedback from Real Customers',
    subtitle:
      'Discover our curated selection of premium carpets, designed to elevate your space with style and comfort..',
    items: TESTIMONIALS,
  },
  blogsSection: {
    eyebrow: 'OUR BLOGS',
    title: 'Explore Our Latest Articles',
    subtitle:
      'Discover our curated selection of premium carpets, designed to elevate your space with style and comfort..',
    maxCount: 4,
  },
  offer: {
    eyebrow: 'Limited Time offer',
    title: 'Flat OFF 20%',
    subtitle: 'Living Room Carpets',
    image: ASSETS.heroBanner,
    offerEndAt: '',
    ctaLabel: 'Explore Now',
    ctaLink: '/collections/living-room-rugs',
  },
  promoBanners: [
    {
      id: 'promo-1',
      eyebrow: 'HAND-KNOTTED HERITAGE',
      title: 'Vintage Persian Rugs',
      link: '/collections/traditional-rugs',
      image: RUG_PHOTOS[1],
    },
    {
      id: 'promo-2',
      eyebrow: 'ARTISANAL TEXTURES',
      title: 'Pure Wool Carpets',
      link: '/collections/wool-rugs',
      image: RUG_PHOTOS[2],
    },
    {
      id: 'promo-3',
      eyebrow: 'CONTEMPORARY LIVING',
      title: 'Modern Designer Rugs',
      link: '/collections/modern-rugs',
      image: RUG_PHOTOS[3],
    },
  ],
  branding: {
    brandName: 'Bhadohi Looms',
    tagline: 'ELEGANCE UNDERFOOT, ALWAYS',
    logoUrl: ASSETS.logoWhite,
    faviconUrl: '',
    seoTitle: 'Bhadohi Looms — Elegance Underfoot, Always',
    seoDescription:
      'Discover our curated collection of hand-knotted wool, vintage Persian, and modern luxury carpets.',
  },
  heroCtas: {
    primaryLabel: 'Shop Now',
    primaryLink: '/collections/all',
    secondaryLabel: 'Our Collection',
    secondaryLink: '/collections/all',
  },
  whyChooseUsSection: {
    eyebrow: 'WHY CHOOSE US',
    title: 'Explore Exceptional Features',
    subtitle:
      'Discover our curated selection of handcrafted carpets, woven to elevate every room with enduring warmth and comfort.',
    items: [
      {
        title: '100% Secure Payments',
        desc: 'Shop with complete peace of mind using encrypted checkout across UPI, cards, and COD.',
      },
      {
        title: 'Atelier Support · Mon–Sat',
        desc: 'Our Bhadohi carpet specialists assist with sizing, yarn swatches, and custom loom advice.',
      },
      {
        title: 'Free Insured Shipping',
        desc: 'Get free delivery on all carpet orders, carefully rolled and moisture-sealed to your doorstep.',
      },
      {
        title: 'Money-Back Guarantee',
        desc: 'Try your carpet at home with our hassle-free 30-day return and exchange guarantee.',
      },
    ],
  },
  marqueeItems: [
    'Free Insured Express Delivery',
    '30-Day Risk-Free Home Trial',
    'Bespoke Loom Sizing — Zero Custom Fee',
    '100% Hand-Knotted NZ Wool & Mulberry Silk',
  ],
  quickLinks: [
    { label: 'Custom Rugs Atelier', href: '/pages/custom-rugs' },
    { label: 'Carpet Size Guide', href: '/pages/size-guide' },
    { label: 'Wishlist', href: '/pages/wishlist' },
    { label: 'Track Your Order', href: '/track-order' },
    { label: 'Our Journal', href: '/blogs/news' },
    { label: 'About Us', href: '/pages/about-us' },
  ],
  aboutPage: {
    eyebrow: 'Our Weaving Heritage',
    title: 'Bhadohi Looms',
    subtitle: 'Handcrafted rugs rooted in India’s historic carpet capital.',
    heading: 'Master Artisans, Generations of Loom Craft',
    body1:
      'Born in the historic weaving clusters of Bhadohi, Uttar Pradesh, Bhadohi Looms partners directly with multi-generational master weavers, wool carders, and natural dyers to craft heirloom carpets without middleman markups.',
    body2:
      'Every rug passes a multi-point hand-shearing, wash, and knot-density inspection before being moisture-wrapped and shipped insured to living rooms worldwide.',
    imageBadge: 'Bhadohi Atelier • Hand-Knotted & Hand-Tufted',
    ctaTitle: 'Looking for a bespoke dimension or shade?',
    ctaBody:
      'Commission a custom rug tailored to your floor plan, or test our ready collections risk-free.',
  },
  customRugsConfig: {
    heroTitle: 'Custom Rugs, Woven to Your Architecture',
    heroSubtitle:
      'Commission a handcrafted rug tailored to your exact floor plan, color palette, fiber, and weave—loomed by third-generation Bhadohi artisans with zero extra customization fees.',
    fibers: [
      { id: 'nz-wool', label: 'New Zealand Wool', inrPerSqFt: 850, desc: 'Soft, resilient & dense plush comfort' },
      { id: 'wool-silk', label: 'NZ Wool & Silk Blend', inrPerSqFt: 1150, desc: 'Matte wool foundation with silk highlights' },
      { id: 'bamboo-silk', label: 'Pure Mulberry Silk', inrPerSqFt: 1850, desc: 'Heirloom sheen & ultra-fine detail' },
      { id: 'jute-wool', label: 'Natural Jute & Wool', inrPerSqFt: 650, desc: 'Warm organic texture for relaxed living' },
    ],
    weaves: [
      { id: 'hand-knotted', label: 'Hand-Knotted', mult: 1.25, leadTime: '8–10 weeks' },
      { id: 'hand-tufted', label: 'Hand-Tufted', mult: 1.0, leadTime: '5–7 weeks' },
      { id: 'hand-woven', label: 'Handwoven Flatweave', mult: 0.85, leadTime: '4–6 weeks' },
      { id: 'handloom', label: 'Handloom', mult: 0.9, leadTime: '4–6 weeks' },
    ],
  },
  contactConfig: {
    supportHours: 'Monday – Saturday, 9:30 AM – 7:00 PM IST (Replies within 24 hrs)',
    topics: [
      'Room Styling & Sizing Advice',
      'Custom Loom Size Inquiry',
      'Order Status & Tracking',
      '30-Day Home Trial / Return',
      'Trade & Interior Designer Inquiry',
    ],
  },
  sizeGuideConfig: {
    goldenRule:
      'Always leave 12–24 inches (30–60 cm) of bare floor along room walls—except corridors where 4–6 inches on each side keeps the runner framed cleanly.',
  },
  footer: DEFAULT_FOOTER,
};

export function buildDefaultSizes(base8x10Price: number, compareAt?: number): SizeVariant[] {
  const ratio = compareAt && compareAt > base8x10Price ? compareAt / base8x10Price : 1.15;
  const make = (label: string, mult: number): SizeVariant => {
    const p = Math.round(base8x10Price * mult);
    return { label, price: p, compareAtPrice: Math.round(p * ratio) };
  };
  return [
    make('5×7 ft', 0.65),
    make('6×9 ft', 0.82),
    make('8×10 ft', 1),
    make('9×12 ft', 1.28),
    make('Runner (2.5×10 ft)', 0.52),
  ];
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'p-1',
    slug: 'berber-beni-ourain-rug',
    title: 'Berber Beni Ourain Rug',
    vendor: 'Carpet Haven',
    category: 'Wool',
    categorySlug: 'wool-rugs',
    size: '8 x 10ft',
    price: 960,
    compareAtPrice: 1100,
    discountPercent: 13,
    inStock: true,
    colors: ['Brown', 'Black', 'Beige'],
    rating: 5,
    reviewCount: 1,
    soldLast24h: 8,
    viewingNow: 12,
    image: RUG_PHOTOS[0],
    gallery: [RUG_PHOTOS[0], RUG_PHOTOS[1], RUG_PHOTOS[2], RUG_PHOTOS[3]],
    description: [
      'Hand-knotted from 100% pure New Zealand and Moroccan highland wool, the Berber Beni Ourain Rug brings plush warmth and timeless geometric elegance to modern and classic interiors.',
      'Crafted by master weavers with dense pile construction for lasting durability, soft underfoot comfort, and natural stain resistance.',
    ],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'p-2',
    slug: 'diamond-rug',
    title: 'Diamond Rug',
    vendor: 'Rug Republic',
    category: 'Modern',
    categorySlug: 'modern-rugs',
    size: '8 x 10ft',
    price: 135,
    compareAtPrice: 150,
    discountPercent: 10,
    inStock: true,
    colors: ['Beige', 'Brown', 'Black'],
    rating: 5,
    reviewCount: 14,
    soldLast24h: 5,
    viewingNow: 9,
    image: RUG_PHOTOS[1],
    gallery: [RUG_PHOTOS[1], RUG_PHOTOS[2], RUG_PHOTOS[3], RUG_PHOTOS[4]],
    description: [
      'A crisp diamond-lattice modern carpet woven with balanced texture and understated neutral tones.',
      'Ideal for contemporary living rooms, dining spaces, and sunlit bedrooms.',
    ],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'p-3',
    slug: 'jute-rug-carpet',
    title: 'Jute Rug Carpet',
    vendor: 'Home Decor',
    category: 'Living Room',
    categorySlug: 'living-room-rugs',
    size: '8 x 10ft',
    price: 240,
    compareAtPrice: 300,
    discountPercent: 20,
    inStock: true,
    colors: ['Beige', 'Brown'],
    rating: 4.8,
    reviewCount: 22,
    soldLast24h: 11,
    viewingNow: 15,
    image: RUG_PHOTOS[2],
    gallery: [RUG_PHOTOS[2], RUG_PHOTOS[3], RUG_PHOTOS[5], RUG_PHOTOS[0]],
    description: [
      'Hand-braided natural jute fibers create an organic, breathable foundation that layers effortlessly in living rooms and sunrooms.',
    ],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'p-4',
    slug: 'oushak-wool-rug',
    title: 'Oushak Wool Rug',
    vendor: 'Carpet Haven',
    category: 'Traditional',
    categorySlug: 'traditional-rugs',
    size: '9 x 12ft',
    price: 680,
    compareAtPrice: 800,
    discountPercent: 15,
    inStock: true,
    colors: ['Brown', 'Beige'],
    rating: 5,
    reviewCount: 19,
    soldLast24h: 6,
    viewingNow: 14,
    image: RUG_PHOTOS[3],
    gallery: [RUG_PHOTOS[3], RUG_PHOTOS[4], RUG_PHOTOS[1], RUG_PHOTOS[2]],
    description: [
      'Inspired by heirloom Anatolian Oushak medallions, softly stone-washed for a lived-in vintage patina.',
    ],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'p-5',
    slug: 'navajo-inspired-rug',
    title: 'Navajo Inspired Rug',
    vendor: 'Artisan Loom',
    category: 'Modern',
    categorySlug: 'modern-rugs',
    size: '6 x 9ft',
    price: 390,
    compareAtPrice: 450,
    discountPercent: 13,
    inStock: true,
    colors: ['Brown', 'Black', 'Beige'],
    rating: 4.9,
    reviewCount: 9,
    soldLast24h: 4,
    viewingNow: 7,
    image: RUG_PHOTOS[4],
    gallery: [RUG_PHOTOS[4], RUG_PHOTOS[5], RUG_PHOTOS[3], RUG_PHOTOS[4]],
    description: [
      'Bold tribal geometry in warm earthy hues, flat-woven from pure wool for high-traffic living areas.',
    ],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'p-6',
    slug: 'cozy-shag-rug',
    title: 'Cozy Shag Rug',
    vendor: 'Carpet Haven',
    category: 'Living Room',
    categorySlug: 'living-room-rugs',
    size: '8 x 10ft',
    price: 310,
    compareAtPrice: 360,
    discountPercent: 14,
    inStock: true,
    colors: ['Beige', 'Brown'],
    rating: 4.9,
    reviewCount: 31,
    soldLast24h: 9,
    viewingNow: 18,
    image: RUG_PHOTOS[5],
    gallery: [RUG_PHOTOS[5], RUG_PHOTOS[0], RUG_PHOTOS[5], RUG_PHOTOS[0]],
    description: [
      'Deep, cloud-like high-pile shag woven for ultimate bedroom and lounge comfort.',
    ],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'p-7',
    slug: 'istanbul-medallion-carpet',
    title: 'Istanbul Medallion Carpet',
    vendor: 'Carpet Haven',
    category: 'Traditional',
    categorySlug: 'traditional-rugs',
    size: '8 x 10ft',
    price: 540,
    compareAtPrice: 640,
    discountPercent: 16,
    inStock: true,
    colors: ['Brown', 'Beige', 'Black'],
    rating: 5,
    reviewCount: 12,
    soldLast24h: 7,
    viewingNow: 11,
    image: RUG_PHOTOS[0],
    gallery: [RUG_PHOTOS[0], RUG_PHOTOS[1], RUG_PHOTOS[2], RUG_PHOTOS[3]],
    description: ['Classic floral medallion motif with finely knotted border detailing.'],
    isFeatured: true,
  },
  {
    id: 'p-8',
    slug: 'persian-kashan-heritage',
    title: 'Persian Kashan Heritage',
    vendor: 'Artisan Loom',
    category: 'Traditional',
    categorySlug: 'traditional-rugs',
    size: '9 x 12ft',
    price: 890,
    compareAtPrice: 999,
    discountPercent: 11,
    inStock: true,
    colors: ['Brown', 'Black'],
    rating: 5,
    reviewCount: 17,
    soldLast24h: 5,
    viewingNow: 10,
    image: RUG_PHOTOS[1],
    gallery: [RUG_PHOTOS[1], RUG_PHOTOS[2], RUG_PHOTOS[3], RUG_PHOTOS[4]],
    description: ['Authentic Kashan-inspired floral vine carpet with natural vegetable dyes.'],
    isTrending: true,
  },
  {
    id: 'p-9',
    slug: 'botanical-silk-floral-rug',
    title: 'Botanical Silk Floral Rug',
    vendor: 'Home Decor',
    category: 'Traditional',
    categorySlug: 'traditional-rugs',
    size: '5 x 7ft',
    price: 420,
    compareAtPrice: 500,
    discountPercent: 16,
    inStock: true,
    colors: ['Beige', 'Brown'],
    rating: 4.8,
    reviewCount: 8,
    soldLast24h: 3,
    viewingNow: 6,
    image: RUG_PHOTOS[2],
    gallery: [RUG_PHOTOS[2], RUG_PHOTOS[3], RUG_PHOTOS[4], RUG_PHOTOS[5]],
    description: ['Lustrous silk-blend floral rug crafted for refined formal spaces.'],
    isFeatured: true,
  },
  {
    id: 'p-10',
    slug: 'executive-slate-office-carpet',
    title: 'Executive Slate Office Carpet',
    vendor: 'Rug Republic',
    category: 'Hallway & Entryway',
    categorySlug: 'hallway-entryway-rugs',
    size: '8 x 10ft',
    price: 295,
    compareAtPrice: 350,
    discountPercent: 16,
    inStock: true,
    colors: ['Black', 'Brown'],
    rating: 4.7,
    reviewCount: 11,
    soldLast24h: 4,
    viewingNow: 8,
    image: RUG_PHOTOS[3],
    gallery: [RUG_PHOTOS[3], RUG_PHOTOS[4], RUG_PHOTOS[5], RUG_PHOTOS[0]],
    description: ['Low-pile, chair-caster-friendly woven office carpet with sound-dampening backing.'],
  },
  {
    id: 'p-11',
    slug: 'nordic-line-wool-rug',
    title: 'Nordic Line Wool Rug',
    vendor: 'Carpet Haven',
    category: 'Wool',
    categorySlug: 'wool-rugs',
    size: '8 x 10ft',
    price: 460,
    compareAtPrice: 520,
    discountPercent: 12,
    inStock: true,
    colors: ['Beige', 'Black'],
    rating: 4.9,
    reviewCount: 15,
    soldLast24h: 6,
    viewingNow: 9,
    image: RUG_PHOTOS[4],
    gallery: [RUG_PHOTOS[4], RUG_PHOTOS[5], RUG_PHOTOS[0], RUG_PHOTOS[1]],
    description: ['Minimalist linear wool carpet with hand-bound edges.'],
    isFeatured: true,
  },
  {
    id: 'p-12',
    slug: 'anatolian-kilim-runner',
    title: 'Anatolian Kilim Runner',
    vendor: 'Artisan Loom',
    category: 'Traditional',
    categorySlug: 'traditional-rugs',
    size: '2.5 x 10ft',
    price: 215,
    compareAtPrice: 260,
    discountPercent: 17,
    inStock: true,
    colors: ['Brown', 'Beige'],
    rating: 4.9,
    reviewCount: 10,
    soldLast24h: 5,
    viewingNow: 7,
    image: RUG_PHOTOS[5],
    gallery: [RUG_PHOTOS[5], RUG_PHOTOS[0], RUG_PHOTOS[1], RUG_PHOTOS[2]],
    description: ['Flatweave hallway runner with traditional geometric motifs.'],
  },
  {
    id: 'p-13',
    slug: 'ivory-textured-boucle-rug',
    title: 'Ivory Textured Boucle Rug',
    vendor: 'Carpet Haven',
    category: 'Modern',
    categorySlug: 'modern-rugs',
    size: '8 x 10ft',
    price: 510,
    compareAtPrice: 600,
    discountPercent: 15,
    inStock: true,
    colors: ['Beige', 'Brown'],
    rating: 5,
    reviewCount: 13,
    soldLast24h: 6,
    viewingNow: 11,
    image: RUG_PHOTOS[0],
    gallery: [RUG_PHOTOS[0], RUG_PHOTOS[1], RUG_PHOTOS[2], RUG_PHOTOS[3]],
    description: ['Chunky looped wool boucle texture in warm ivory.'],
    isTrending: true,
  },
  {
    id: 'p-14',
    slug: 'marigold-floral-medallion',
    title: 'Marigold Floral Medallion',
    vendor: 'Home Decor',
    category: 'Traditional',
    categorySlug: 'traditional-rugs',
    size: '8 x 10ft',
    price: 475,
    compareAtPrice: 560,
    discountPercent: 15,
    inStock: true,
    colors: ['Brown', 'Beige'],
    rating: 4.8,
    reviewCount: 7,
    soldLast24h: 3,
    viewingNow: 5,
    image: RUG_PHOTOS[1],
    gallery: [RUG_PHOTOS[1], RUG_PHOTOS[2], RUG_PHOTOS[3], RUG_PHOTOS[4]],
    description: ['Rich floral border carpet hand-tufted for dining and living spaces.'],
  },
  {
    id: 'p-15',
    slug: 'heritage-wool-gabbeh',
    title: 'Heritage Wool Gabbeh',
    vendor: 'Carpet Haven',
    category: 'Wool',
    categorySlug: 'wool-rugs',
    size: '6 x 9ft',
    price: 620,
    compareAtPrice: 720,
    discountPercent: 14,
    inStock: true,
    colors: ['Brown', 'Black', 'Beige'],
    rating: 5,
    reviewCount: 16,
    soldLast24h: 4,
    viewingNow: 9,
    image: RUG_PHOTOS[2],
    gallery: [RUG_PHOTOS[2], RUG_PHOTOS[3], RUG_PHOTOS[4], RUG_PHOTOS[1]],
    description: ['Thick hand-spun wool Gabbeh with subtle tonal abrash variations.'],
  },
  {
    id: 'p-16',
    slug: 'studio-flatweave-office-rug',
    title: 'Studio Flatweave Office Rug',
    vendor: 'Rug Republic',
    category: 'Hallway & Entryway',
    categorySlug: 'hallway-entryway-rugs',
    size: '8 x 10ft',
    price: 265,
    compareAtPrice: 310,
    discountPercent: 15,
    inStock: false,
    colors: ['Black', 'Beige'],
    rating: 4.6,
    reviewCount: 6,
    soldLast24h: 2,
    viewingNow: 4,
    image: RUG_PHOTOS[3],
    gallery: [RUG_PHOTOS[3], RUG_PHOTOS[1], RUG_PHOTOS[2], RUG_PHOTOS[3]],
    description: ['Tightly woven architectural flatweave built for study and studio floors.'],
  },
  {
    id: 'p-17',
    slug: 'sovereign-living-room-carpet',
    title: 'Sovereign Living Room Carpet',
    vendor: 'Carpet Haven',
    category: 'Living Room',
    categorySlug: 'living-room-rugs',
    size: '9 x 12ft',
    price: 740,
    compareAtPrice: 880,
    discountPercent: 16,
    inStock: true,
    colors: ['Beige', 'Brown'],
    rating: 5,
    reviewCount: 21,
    soldLast24h: 9,
    viewingNow: 16,
    image: RUG_PHOTOS[1],
    gallery: [RUG_PHOTOS[1], RUG_PHOTOS[3], RUG_PHOTOS[5], RUG_PHOTOS[4]],
    description: ['Oversized living room anchor carpet with plush underfoot density.'],
  },
  {
    id: 'p-18',
    slug: 'imperial-silk-heirloom-rug',
    title: 'Imperial Silk Heirloom Rug',
    vendor: 'Artisan Loom',
    category: 'Living Room',
    categorySlug: 'living-room-rugs',
    size: '8 x 10ft',
    price: 999,
    compareAtPrice: 1250,
    discountPercent: 20,
    inStock: false,
    colors: ['Brown', 'Black', 'Beige'],
    rating: 5,
    reviewCount: 11,
    soldLast24h: 3,
    viewingNow: 13,
    image: RUG_PHOTOS[3],
    gallery: [RUG_PHOTOS[3], RUG_PHOTOS[4], RUG_PHOTOS[4], RUG_PHOTOS[2]],
    description: ['Fine hand-knotted silk blend heirloom rug with luminous sheen.'],
  },
];

export const PROMO_BANNERS = [
  {
    id: 'promo-1',
    eyebrow: 'ISTANBUL RUGS',
    title: 'MODERN MASTERPIECES',
    image: RUG_PHOTOS[1],
    link: '/collections/modern-rugs',
  },
  {
    id: 'promo-2',
    eyebrow: 'ISTANBUL RUGS',
    title: 'LUXURIOUS WEAVES',
    image: RUG_PHOTOS[2],
    link: '/collections/wool-rugs',
  },
  {
    id: 'promo-3',
    eyebrow: 'ISTANBUL RUGS',
    title: 'LUXURIOUS WEAVES',
    image: RUG_PHOTOS[4],
    link: '/collections/traditional-rugs',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'b-1',
    slug: 'why-choose-wool-carpets-for-your-home-today',
    title: 'Why Choose Wool Carpets for Your Home Today?',
    date: 'Nov, 27 2024',
    comments: 0,
    tag: 'CARE & MATERIAL',
    author: 'Bhadohi Looms Atelier',
    readTime: '4 min read',
    keyTakeaways: [
      'Natural wool fibers have elastic crimp memory, bouncing back cleanly from sofa and dining table impressions.',
      'Thin natural lanolin coats each fiber to repel spills before they set deeply into the pile.',
      'Pure wool regulates room humidity and naturally dampens footsteps and living-room echo.',
    ],
    excerpt:
      'Discover why natural wool remains the gold standard for durability, warmth, and timeless interior comfort.',
    image: RUG_PHOTOS[5],
    content: [
      '## Built-In Resilience From Nature',
      'Natural wool fibers have been prized by master carpet weavers across Bhadohi for centuries. Unlike flat synthetic yarns that crush permanently under heavy furniture legs, wool possesses a natural coiled crimp that acts like a microscopic spring—recovering its loft even in high-traffic hallways and family living rooms.',
      '## Stain Resistance & Easy Upkeep',
      'Each wool strand carries a microscopic outer layer of natural lanolin that helps bead liquid spills on the surface instead of soaking straight through. With regular suction-only vacuuming and quick blotting using a clean white cotton cloth, a pure wool rug effortlessly looks vibrant for decades.',
      '## Thermal Comfort & Acoustic Calm',
      'Beyond texture and durability, dense hand-knotted wool naturally traps a thin layer of insulating air underfoot—keeping marble and hardwood floors warm during winter mornings while absorbing echo in open-plan living and dining spaces.',
    ],
  },
  {
    id: 'b-2',
    slug: 'the-timeless-appeal-of-persian-carpets-forever',
    title: 'The Timeless Appeal of Persian Carpets Forever',
    date: 'Nov, 27 2024',
    comments: 0,
    tag: 'HERITAGE WEAVES',
    author: 'Bhadohi Looms Atelier',
    readTime: '5 min read',
    keyTakeaways: [
      'Medallion geometry naturally centers chandeliers, coffee tables, and formal seating arrangements.',
      'Traditional guard borders frame open spaces without clashing with solid modern upholstery.',
      'Vegetable-dyed heirloom knots mellow gently over years of sunlight instead of fading flatly.',
    ],
    excerpt:
      'Explore the symbolism, medallion symmetry, and hand-knotted artistry behind classic Persian rugs.',
    image: RUG_PHOTOS[4],
    content: [
      '## Medallion Architecture & Storycraft',
      'Every traditional Persian-inspired carpet tells a story through scrolling lotus vines, symmetrical central medallions, and balanced multi-guard borders. Woven knot by knot on vertical looms in Bhadohi, each motif anchors architectural balance inside a room.',
      '## Styling Classic Rugs in Modern Homes',
      'One of interior design’s strongest pairings is placing a richly detailed antique or Kashan medallion rug beneath sleek linen sofas and minimalist timber tables. The warm burgundy, indigo, and sand dyes soften contemporary sharp edges immediately.',
      '## What Makes Hand-Knotted Truly Heirloom',
      'Because the pile is tied individually onto structural warp threads rather than glued to backing latex, high-knot-count heritage rugs can be heirloom-washed, passed down, and enjoyed for generations.',
    ],
  },
  {
    id: 'b-3',
    slug: 'transform-your-space-with-modern-carpets-today',
    title: 'Transform Your Space with Modern Carpets Today',
    date: 'Nov, 27 2024',
    comments: 0,
    tag: 'STYLING GUIDE',
    author: 'Bhadohi Looms Atelier',
    readTime: '4 min read',
    keyTakeaways: [
      'Select an 8×10 ft or 9×12 ft carpet so at least the front legs of every accent chair rest on the rug.',
      'High-low carved geometric pile creates depth in monochrome or neutral living spaces.',
      'Leave 12–18 inches of exposed hardwood or stone border around the room perimeter for balanced proportions.',
    ],
    excerpt:
      'Learn how architectural geometry, subtle textures, and proper rug sizing elevate contemporary rooms.',
    image: RUG_PHOTOS[3],
    content: [
      '## Getting Proportions Right First',
      'Choosing a generous rug size is the fastest way to make a living room look cohesive and expansive. A carpet that floats too small under just a coffee table makes seating feel disconnected—aim instead for at least the front two legs of your sofa and lounge chairs to sit firmly on the weave.',
      '## Using Texture Over Loud Color',
      'Modern interiors thrive on calm palettes—warm oat, slate, terracotta, and bone. Hand-tufted and flatweave contemporary carpets pair tonal wool-and-silk stripes or subtle organic arcs that add depth without overwhelming artwork.',
      '## Don’t Forget a Non-Slip Rug Pad',
      'Adding a cushioned felt-and-rubber rug pad beneath your modern carpet prevents corner curl, keeps runners aligned safely, and extends pile comfort underfoot.',
    ],
  },
  {
    id: 'b-4',
    slug: 'why-silk-carpets-are-the-ultimate-luxury-investment',
    title: 'Why Silk Carpets Are the Ultimate Luxury Investment',
    date: 'Nov, 27 2024',
    comments: 0,
    tag: 'LUXURY COLLECTOR',
    author: 'Bhadohi Looms Atelier',
    readTime: '4 min read',
    keyTakeaways: [
      'Mulberry silk allows extraordinary knot densities for jewel-like floral and architectural clarity.',
      'Silk pile refracts daylight differently from two directions—creating rich sheen from every angle.',
      'Pure silk and silk-blend rugs shine best in low-to-moderate traffic bedrooms and formal parlors.',
    ],
    excerpt:
      'From luminous sheen to ultra-fine knot counts, see what makes silk-blend rugs true collectible works of art.',
    image: RUG_PHOTOS[2],
    content: [
      '## Precision Knot Density & Detail',
      'Fine silk threads allow Bhadohi’s master weavers to tie extraordinarily tight knots per square inch. That structural fineness captures petal curves, calligraphy-fine borders, and botanical veining impossible to achieve in heavier gauge yarns.',
      '## Living With Luminous Nap Direction',
      'Because natural silk is triangular in fiber cross-section, light reflects dynamically depending on the direction of the brushed pile. Viewed from one end of the room, hues glow deep champagne and gold; from the opposite doorway, colors read richer and darker.',
      '## Ideal Room Placement',
      'Showcase silk and silk-wool blends in formal sitting rooms, master bedrooms, and serene private studies where their delicate radiance can be appreciated daily with gentle care.',
    ],
  },
];
