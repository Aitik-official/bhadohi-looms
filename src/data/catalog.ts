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
  heroBanner:
    'https://res.cloudinary.com/rpdxkihi/image/upload/v1796645481/carpet-haven/carpet-asset-13.jpg',
  fallbackCarpet:
    'https://res.cloudinary.com/rpdxkihi/image/upload/v1796634946/carpet-haven/carpet-asset-8.jpg',
};

export const CATEGORIES: CategoryItem[] = [
  { id: 'cat-style', title: 'Style', slug: 'style', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 0, parentSlug: '' },
  { id: 'cat-traditional', title: 'Traditional', slug: 'traditional-carpets', count: 41, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 1, parentSlug: 'style' },
  { id: 'cat-modern', title: 'Modern', slug: 'modern-carpets', count: 153, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 2, parentSlug: 'style' },
  { id: 'cat-contemporary', title: 'Contemporary', slug: 'contemporary-carpets', count: 59, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 3, parentSlug: 'style' },
  { id: 'cat-abstract', title: 'Abstract', slug: 'abstract-carpets', count: 31, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 4, parentSlug: 'style' },
  { id: 'cat-minimalist', title: 'Minimalist', slug: 'minimalist-carpets', count: 70, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 5, parentSlug: 'style' },
  { id: 'cat-neutral', title: 'Neutral', slug: 'neutral-carpets', count: 33, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 6, parentSlug: 'style' },
  { id: 'cat-ombre', title: 'Ombre', slug: 'ombre-carpets', count: 10, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 7, parentSlug: 'style' },
  { id: 'cat-room', title: 'Room', slug: 'room', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 8, parentSlug: '' },
  { id: 'cat-living-room', title: 'Living Room', slug: 'living-room-carpets', count: 298, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 9, parentSlug: 'room' },
  { id: 'cat-bedroom', title: 'Bedroom', slug: 'bedroom-carpets', count: 269, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 10, parentSlug: 'room' },
  { id: 'cat-dining-room', title: 'Dining Room', slug: 'dining-room-carpets', count: 74, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 11, parentSlug: 'room' },
  { id: 'cat-hallway', title: 'Hallway & Entryway', slug: 'hallway-entryway-carpets', count: 18, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 12, parentSlug: 'room' },
  { id: 'cat-construction', title: 'Construction', slug: 'construction', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 13, parentSlug: '' },
  { id: 'cat-hand-knotted', title: 'Hand Knotted', slug: 'hand-knotted-carpets', count: 53, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 14, parentSlug: 'construction' },
  { id: 'cat-hand-tufted', title: 'Hand Tufted', slug: 'hand-tufted-carpets', count: 234, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 15, parentSlug: 'construction' },
  { id: 'cat-hand-woven', title: 'Hand Woven', slug: 'hand-woven-carpets', count: 24, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 16, parentSlug: 'construction' },
  { id: 'cat-handloom', title: 'Handloom', slug: 'handloom-carpets', count: 10, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 17, parentSlug: 'construction' },
  { id: 'cat-material', title: 'Material', slug: 'material', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 18, parentSlug: '' },
  { id: 'cat-wool', title: 'Wool', slug: 'wool-carpets', count: 240, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 19, parentSlug: 'material' },
  { id: 'cat-silk', title: 'Silk', slug: 'silk-carpets', count: 35, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 20, parentSlug: 'material' },
  { id: 'cat-jute', title: 'Jute', slug: 'jute-carpets', count: 18, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 21, parentSlug: 'material' },
  { id: 'cat-size', title: 'Size', slug: 'size', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 22, parentSlug: '' },
  { id: 'cat-4x6', title: '4x6 ft Carpets', slug: '4x6-ft-carpets', count: 282, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 23, parentSlug: 'size' },
  { id: 'cat-5x8', title: '5x8 ft Carpets', slug: '5x8-ft-carpets', count: 300, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 24, parentSlug: 'size' },
  { id: 'cat-6x9', title: '6x9 ft Carpets', slug: '6x9-ft-carpets', count: 300, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 25, parentSlug: 'size' },
  { id: 'cat-8x10', title: '8x10 ft Carpets', slug: '8x10-ft-carpets', count: 301, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 26, parentSlug: 'size' },
  { id: 'cat-9x12', title: '9x12 ft Carpets', slug: '9x12-ft-carpets', count: 301, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 27, parentSlug: 'size' },
  { id: 'cat-10x14', title: '10x14 ft Carpets', slug: '10x14-ft-carpets', count: 206, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 28, parentSlug: 'size' },
  { id: 'cat-area-carpets', title: 'Area Carpets', slug: 'area-carpets', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: true, homeOrder: 29, parentSlug: '' },
  { id: 'cat-bestseller', title: 'Bestseller', slug: 'best-seller', count: 97, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 30, parentSlug: 'area-carpets' },
  { id: 'cat-runners', title: 'Runners', slug: 'runner-carpets', count: 7, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 31, parentSlug: 'area-carpets' },
  { id: 'cat-premium', title: 'Premium Carpets', slug: 'premium-carpets', count: 80, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 32, parentSlug: 'area-carpets' },
  { id: 'cat-round', title: 'Round Carpets', slug: 'round-carpets', count: 14, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 33, parentSlug: 'area-carpets' },
  { id: 'cat-shaped', title: 'Shaped Carpets', slug: 'shaped-carpets', count: 39, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 34, parentSlug: 'area-carpets' },
  { id: 'cat-view-all', title: 'View All Carpets', slug: 'all', count: 318, image: ASSETS.fallbackCarpet, showInNavbar: true, showOnHome: false, homeOrder: 35, parentSlug: 'area-carpets' },
];

const CARPET_PHOTOS = [
  'https://res.cloudinary.com/rpdxkihi/image/upload/v1796635039/carpet-haven/carpet-asset-7.jpg',
  'https://res.cloudinary.com/rpdxkihi/image/upload/v1796634946/carpet-haven/carpet-asset-8.jpg',
  'https://res.cloudinary.com/rpdxkihi/image/upload/v1796634947/carpet-haven/carpet-asset-9.jpg',
  'https://res.cloudinary.com/rpdxkihi/image/upload/v1796634948/carpet-haven/carpet-asset-10.jpg',
  'https://res.cloudinary.com/rpdxkihi/image/upload/v1796635041/carpet-haven/carpet-asset-11.jpg',
  'https://res.cloudinary.com/rpdxkihi/image/upload/v1796635042/carpet-haven/carpet-asset-12.jpg',
];

export const CARPET_PAD_PRICE = 45;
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
        desc: 'In-stock carpets are rolled, inspected, and handed over to courier within 2 business days.',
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
        label: 'Ready-to-Ship Carpets',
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
    label: 'No-Return Policy',
    eyebrow: 'All Sales Final',
    title: 'No-Return & Final Sale Policy',
    subtitle:
      'All orders placed on Bhadohi Looms are final sale and non-returnable. Please verify dimensions, color, and weave carefully before ordering.',
    content:
      'Because Bhadohi Looms fulfills every order directly as a final sale without supplier returns, we are unable to accept returns, refunds, or exchanges once an order is placed.\n\nWe encourage customers to confirm room dimensions with our Size Guide, review product photos carefully, or contact our team with any questions before checkout. If an order arrives visibly damaged in transit, please reach out to support with clear photos within 48 hours of delivery so we can assist with the carrier claim.',
    enabled: true,
    highlights: [
      {
        title: 'All Sales Final',
        desc: 'Standard and custom-sized carpet orders cannot be returned or exchanged once placed.',
      },
      {
        title: 'Measure Before Ordering',
        desc: 'Use our Room Size Guide or ask our support team to confirm sizing and details first.',
      },
      {
        title: 'Quality Checked & Insured',
        desc: 'Every carpet is inspected and moisture-sealed before insured dispatch from Bhadohi.',
      },
    ],
    sectionHeading: 'Before You Place an Order',
    sectionItems: [
      {
        label: 'Step 1 — Verify Dimensions',
        detail:
          'Measure your room carefully and leave desired floor clearance before selecting a size.',
      },
      {
        label: 'Step 2 — Ask Questions First',
        detail:
          'Contact us anytime for fiber, weave, or lighting guidance prior to completing checkout.',
      },
      {
        label: 'Step 3 — Transit Damage Support',
        detail:
          'Inspect outer packaging upon delivery and share photos within 48 hours if transit damage occurs.',
      },
    ],
  },
  {
    slug: 'faqs',
    label: "FAQ's",
    eyebrow: 'Help Center',
    title: 'Frequently Asked Questions',
    subtitle:
      'Instant answers on insured delivery, our final-sale policy, bespoke loom sizes, and pure wool care.',
    content: '',
    enabled: true,
    highlights: [
      {
        title: 'Insured Delivery',
        desc: '4–6 business day insured shipping in moisture-sealed protective rolls.',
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
        category: 'Delivery & Orders',
        q: 'How long does carpet delivery take?',
        a: 'Ready-to-ship carpets are dispatched within 24–48 hours in moisture-resistant protective wrapping and arrive insured within 4–6 business days across India.',
      },
      {
        category: 'Delivery & Orders',
        q: 'Can I return or exchange a carpet after delivery?',
        a: 'No. All sales on Bhadohi Looms are final and we do not accept returns, refunds, or exchanges. Please double-check your dimensions, color, and weave details before placing an order.',
      },
      {
        category: 'Delivery & Orders',
        q: 'Are there extra charges for shipping?',
        a: 'Standard insured shipping across India is completely free on ready-to-ship carpets.',
      },
      {
        category: 'Custom Looms',
        q: 'Do you weave custom carpet dimensions?',
        a: 'Yes. On any product page, click "Calculate Custom Size" to enter your exact room width and length in feet and submit a bespoke weaving request to our Bhadohi master weavers.',
      },
      {
        category: 'Custom Looms',
        q: 'Can I cancel or return a custom-commissioned carpet?',
        a: 'All orders—including custom-woven dimensions crafted to your floor plan—are final sale and non-returnable once confirmed.',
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
        a: 'We accept UPI, RuPay, major credit/debit cards, and Cash on Delivery (COD) depending on your location. You can also apply discount codes such as WELCOME10 in the cart.',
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
      'Clear terms covering order fulfillment, authentic hand-crafted variations, pricing, and our final-sale policy.',
    content:
      'By placing an order with Bhadohi Looms, you agree to our no-return (final sale) policy, insured shipping terms, and natural-fiber care guidelines.\n\nHand-knotted carpets may exhibit subtle artisanal variations in knot density and natural dye tone, which are hallmarks of authentic craftsmanship.',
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
          'Following our natural-fiber care steps helps preserve weave integrity and longevity. All sales are final and non-returnable.',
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
    avatar:
      'https://res.cloudinary.com/rpdxkihi/image/upload/v1797923380/carpet-haven/testimonial-avatar-1.jpg',
  },
  {
    id: 't-2',
    name: 'Charlie Quitzon',
    role: 'Customer',
    rating: 5,
    quote:
      'Fast delivery, rich natural colors, and zero shedding. Ordering our custom 8x10 carpet online was effortless from start to finish.',
    avatar:
      'https://res.cloudinary.com/rpdxkihi/image/upload/v1797923381/carpet-haven/testimonial-avatar-2.jpg',
  },
  {
    id: 't-3',
    name: 'Kristina Grimess',
    role: 'Customer',
    rating: 5,
    quote:
      'True heirloom quality. The detail in the border and the softness underfoot make it feel like a gallery piece in our home.',
    avatar:
      'https://res.cloudinary.com/rpdxkihi/image/upload/v1797923383/carpet-haven/testimonial-avatar-3.jpg',
  },
];

export const DEFAULT_SITE_MEDIA: SiteMediaData = {
  announcementText: 'Free insured express delivery across India',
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
      image: CARPET_PHOTOS[1],
    },
    {
      id: 'hero-3',
      eyebrow: 'Artisanal Pure Wool',
      headline: 'Woven for Comfort, Built for Generations',
      image: CARPET_PHOTOS[4],
    },
  ],
  featuredSection: {
    eyebrow: 'FEATURE PRODUCTS',
    title: 'Exclusive Carpet Designs',
    subtitle:
      'Discover our curated selection of premium carpets, designed to elevate your space with style and comfort..',
    tabSlugs: ['modern-carpets', 'traditional-carpets', 'wool-carpets'],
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
    ctaLink: '/collections/living-room-carpets',
  },
  promoBanners: [
    {
      id: 'promo-1',
      eyebrow: 'HAND-KNOTTED HERITAGE',
      title: 'Vintage Persian Carpets',
      link: '/collections/traditional-carpets',
      image: CARPET_PHOTOS[1],
    },
    {
      id: 'promo-2',
      eyebrow: 'ARTISANAL TEXTURES',
      title: 'Pure Wool Carpets',
      link: '/collections/wool-carpets',
      image: CARPET_PHOTOS[2],
    },
    {
      id: 'promo-3',
      eyebrow: 'CONTEMPORARY LIVING',
      title: 'Modern Designer Carpets',
      link: '/collections/modern-carpets',
      image: CARPET_PHOTOS[3],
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
        title: 'Quality Inspected',
        desc: 'Every carpet undergoes hand-shearing and multi-point quality checks before insured dispatch.',
      },
    ],
  },
  marqueeItems: [
    'Free Insured Express Delivery',
    'Bespoke Loom Sizing — Zero Custom Fee',
    '100% Hand-Knotted NZ Wool & Mulberry Silk',
  ],
  quickLinks: [
    { label: 'Custom Carpets Atelier', href: '/pages/custom-carpets' },
    { label: 'Carpet Size Guide', href: '/pages/size-guide' },
    { label: 'Wishlist', href: '/pages/wishlist' },
    { label: 'Track Your Order', href: '/track-order' },
    { label: 'Our Journal', href: '/blogs/news' },
    { label: 'About Us', href: '/pages/about-us' },
  ],
  aboutPage: {
    eyebrow: 'Our Weaving Heritage',
    title: 'Bhadohi Looms',
    subtitle: 'Handcrafted carpets rooted in India’s historic carpet capital.',
    heading: 'Master Artisans, Generations of Loom Craft',
    body1:
      'Born in the historic weaving clusters of Bhadohi, Uttar Pradesh, Bhadohi Looms partners directly with multi-generational master weavers, wool carders, and natural dyers to craft heirloom carpets without middleman markups.',
    body2:
      'Every carpet passes a multi-point hand-shearing, wash, and knot-density inspection before being moisture-wrapped and shipped insured to living rooms worldwide.',
    imageBadge: 'Bhadohi Atelier • Hand-Knotted & Hand-Tufted',
    ctaTitle: 'Looking for a bespoke dimension or shade?',
    ctaBody:
      'Commission a custom carpet tailored to your floor plan, or explore our curated ready-to-ship collections.',
  },
  customRugsConfig: {
    heroTitle: 'Custom Carpets, Woven to Your Architecture',
    heroSubtitle:
      'Commission a handcrafted carpet tailored to your exact floor plan, color palette, fiber, and weave—loomed by third-generation Bhadohi artisans with zero extra customization fees.',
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
      'Transit Damage / Order Help',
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

// Initial theme demo products removed; catalog products are managed dynamically in MongoDB.
export const PRODUCTS: ProductItem[] = [];

export const PROMO_BANNERS = [
  {
    id: 'promo-1',
    eyebrow: 'ISTANBUL CARPETS',
    title: 'MODERN MASTERPIECES',
    image: CARPET_PHOTOS[1],
    link: '/collections/modern-carpets',
  },
  {
    id: 'promo-2',
    eyebrow: 'ISTANBUL CARPETS',
    title: 'LUXURIOUS WEAVES',
    image: CARPET_PHOTOS[2],
    link: '/collections/wool-carpets',
  },
  {
    id: 'promo-3',
    eyebrow: 'ISTANBUL CARPETS',
    title: 'LUXURIOUS WEAVES',
    image: CARPET_PHOTOS[4],
    link: '/collections/traditional-carpets',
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
    image: CARPET_PHOTOS[5],
    content: [
      '## Built-In Resilience From Nature',
      'Natural wool fibers have been prized by master carpet weavers across Bhadohi for centuries. Unlike flat synthetic yarns that crush permanently under heavy furniture legs, wool possesses a natural coiled crimp that acts like a microscopic spring—recovering its loft even in high-traffic hallways and family living rooms.',
      '## Stain Resistance & Easy Upkeep',
      'Each wool strand carries a microscopic outer layer of natural lanolin that helps bead liquid spills on the surface instead of soaking straight through. With regular suction-only vacuuming and quick blotting using a clean white cotton cloth, a pure wool carpet effortlessly looks vibrant for decades.',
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
      'Explore the symbolism, medallion symmetry, and hand-knotted artistry behind classic Persian carpets.',
    image: CARPET_PHOTOS[4],
    content: [
      '## Medallion Architecture & Storycraft',
      'Every traditional Persian-inspired carpet tells a story through scrolling lotus vines, symmetrical central medallions, and balanced multi-guard borders. Woven knot by knot on vertical looms in Bhadohi, each motif anchors architectural balance inside a room.',
      '## Styling Classic Carpets in Modern Homes',
      'One of interior design’s strongest pairings is placing a richly detailed antique or Kashan medallion carpet beneath sleek linen sofas and minimalist timber tables. The warm burgundy, indigo, and sand dyes soften contemporary sharp edges immediately.',
      '## What Makes Hand-Knotted Truly Heirloom',
      'Because the pile is tied individually onto structural warp threads rather than glued to backing latex, high-knot-count heritage carpets can be heirloom-washed, passed down, and enjoyed for generations.',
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
      'Select an 8×10 ft or 9×12 ft carpet so at least the front legs of every accent chair rest on the carpet.',
      'High-low carved geometric pile creates depth in monochrome or neutral living spaces.',
      'Leave 12–18 inches of exposed hardwood or stone border around the room perimeter for balanced proportions.',
    ],
    excerpt:
      'Learn how architectural geometry, subtle textures, and proper carpet sizing elevate contemporary rooms.',
    image: CARPET_PHOTOS[3],
    content: [
      '## Getting Proportions Right First',
      'Choosing a generous carpet size is the fastest way to make a living room look cohesive and expansive. A carpet that floats too small under just a coffee table makes seating feel disconnected—aim instead for at least the front two legs of your sofa and lounge chairs to sit firmly on the weave.',
      '## Using Texture Over Loud Color',
      'Modern interiors thrive on calm palettes—warm oat, slate, terracotta, and bone. Hand-tufted and flatweave contemporary carpets pair tonal wool-and-silk stripes or subtle organic arcs that add depth without overwhelming artwork.',
      '## Don’t Forget a Non-Slip Carpet Pad',
      'Adding a cushioned felt-and-rubber carpet pad beneath your modern carpet prevents corner curl, keeps runners aligned safely, and extends pile comfort underfoot.',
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
      'Pure silk and silk-blend carpets shine best in low-to-moderate traffic bedrooms and formal parlors.',
    ],
    excerpt:
      'From luminous sheen to ultra-fine knot counts, see what makes silk-blend carpets true collectible works of art.',
    image: CARPET_PHOTOS[2],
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
