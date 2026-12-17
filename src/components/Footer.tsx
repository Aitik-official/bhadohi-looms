'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  CheckCircle2,
  Facebook,
  Instagram,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Truck,
  Twitter,
} from 'lucide-react';
import { DEFAULT_FOOTER, DEFAULT_POLICIES, PolicyItem } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

const PAYMENT_LOGOS = [
  {
    name: 'Visa',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/cards/visa.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'Mastercard',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/cards/mastercard.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'UPI',
    src: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/upi/default.svg',
    imgClass: 'h-5 w-auto object-contain',
  },
  {
    name: 'RuPay',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/cards/rupay.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'American Express',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/cards/american-express.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'Google Pay',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/wallets/google-pay.svg',
    imgClass: 'w-full h-full object-cover',
  },
  {
    name: 'Apple Pay',
    src: 'https://cdn.jsdelivr.net/gh/datatrans/payment-logos@master/assets/wallets/apple-pay.svg',
    imgClass: 'w-full h-full object-cover',
  },
];

export const Footer: React.FC = () => {
  const pathname = usePathname();
  const { t } = useStore();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [footer, setFooter] = useState(DEFAULT_FOOTER);
  const [policies, setPolicies] = useState<PolicyItem[]>(DEFAULT_POLICIES);

  useEffect(() => {
    fetch('/api/media')
      .then((r) => r.json())
      .then((d) => {
        if (d?.media?.footer) setFooter({ ...DEFAULT_FOOTER, ...d.media.footer });
      })
      .catch(() => {});
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.policies) && d.policies.length > 0) {
          setPolicies(d.policies);
        }
      })
      .catch(() => {});
  }, []);

  if (pathname.startsWith('/admin')) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus('done');
        setEmail('');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <footer className="bg-geometric-pattern bg-footerBg border-t border-cardBorder text-brandText">
      {/* Heritage Assurance Strip */}
      <div className="border-b border-frameBorder/70 bg-white/45 backdrop-blur-[2px]">
        <div className="max-w-site mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              icon: Award,
              title: 'Artisan Certified',
              desc: 'Genuine Bhadohi hand-knotted & tufted looms',
            },
            {
              icon: Truck,
              title: 'Insured Express Delivery',
              desc: 'Protective roll packaging worldwide',
            },
            {
              icon: RotateCcw,
              title: '30-Day Home Trial',
              desc: 'Complimentary pickup on standard sizes',
            },
            {
              icon: Lock,
              title: '256-Bit Secure Checkout',
              desc: 'UPI, cards, wallets & net banking',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-[3px] bg-headerBg text-gold flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={15} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-brandText leading-tight">{item.title}</p>
                  <p className="text-[11px] text-brandMuted leading-snug mt-0.5">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-site mx-auto px-4 sm:px-6 pt-10 md:pt-12 pb-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_0.95fr_0.9fr_1.45fr] gap-8">
        {/* Col 1 — Brand Story & Socials */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 mb-3.5">
            <img src="/logo.svg" alt="Bhadohi Looms" className="h-12 w-auto object-contain" />
          </Link>
          <p className="text-sm text-brandMuted mb-5 max-w-[320px] leading-relaxed">
            {footer.description}
          </p>
          <p className="text-xs font-bold uppercase tracking-wider text-brandText mb-2.5">
            Follow Us
          </p>
          <div className="flex gap-2">
            {[
              { icon: <Linkedin size={15} />, label: 'LinkedIn', href: footer.linkedin },
              { icon: <Instagram size={15} />, label: 'Instagram', href: footer.instagram },
              { icon: <Facebook size={15} />, label: 'Facebook', href: footer.facebook },
              { icon: <Twitter size={15} />, label: 'Twitter', href: footer.twitter },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href || `#${s.label.toLowerCase()}`}
                aria-label={s.label}
                className="w-[34px] h-[34px] rounded-[3px] border border-frameBorder bg-white/75 flex items-center justify-center transition-colors hover:bg-accent hover:border-accent hover:text-white"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Col 2 — Curated Collections */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-brandText mb-4 pb-1.5 border-b border-frameBorder/60">
            {t('usefulLinks')}
          </h4>
          <ul className="flex flex-col gap-2.5 text-sm text-brandMuted">
            <li>
              <Link href="/collections/all" className="hover:text-accent transition-colors">
                Shop All Carpets
              </Link>
            </li>
            <li>
              <Link href="/collections/wool-rugs" className="hover:text-accent transition-colors">
                Wool Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/traditional-rugs" className="hover:text-accent transition-colors">
                Traditional Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/modern-rugs" className="hover:text-accent transition-colors">
                Modern Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/hand-knotted-rugs" className="hover:text-accent transition-colors">
                Hand Knotted Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/living-room-rugs" className="hover:text-accent transition-colors">
                Living Room Rugs
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3 — Explore & Client Care */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-brandText mb-4 pb-1.5 border-b border-frameBorder/60">
            {t('quickLinks')}
          </h4>
          <ul className="flex flex-col gap-2.5 text-sm text-brandMuted">
            <li>
              <Link href="/pages/custom-rugs" className="hover:text-accent transition-colors">
                Custom Rugs Atelier
              </Link>
            </li>
            <li>
              <Link href="/pages/size-guide" className="hover:text-accent transition-colors">
                Carpet Size Guide
              </Link>
            </li>
            <li>
              <Link href="/pages/wishlist" className="hover:text-accent transition-colors">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-accent transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/blogs/news" className="hover:text-accent transition-colors">
                Our Journal
              </Link>
            </li>
            <li>
              <Link href="/pages/about-us" className="hover:text-accent transition-colors">
                About Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4 — Policies */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-brandText mb-4 pb-1.5 border-b border-frameBorder/60">
            Policies
          </h4>
          <ul className="flex flex-col gap-2.5 text-sm text-brandMuted">
            {policies.map((pol) => (
              <li key={pol.slug}>
                <Link href={`/pages/${pol.slug}`} className="hover:text-accent transition-colors">
                  {pol.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/pages/contact" className="hover:text-accent transition-colors">
                Contact Support
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 5 — Contact & Framed Newsletter */}
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-brandText mb-3.5 pb-1.5 border-b border-frameBorder/60">
              {t('contactUs')}
            </h4>
            <div className="space-y-2 text-sm text-brandMuted">
              <a
                href={`tel:${footer.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 hover:text-accent transition-colors"
              >
                <Phone size={14} className="text-accent shrink-0" />
                <span>{footer.phone}</span>
              </a>
              <a
                href={`mailto:${footer.email}`}
                className="flex items-center gap-2 hover:text-accent transition-colors"
              >
                <Mail size={14} className="text-accent shrink-0" />
                <span className="truncate">{footer.email}</span>
              </a>
              {(footer.address || DEFAULT_FOOTER.address) && (
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="text-accent shrink-0 mt-1" />
                  <span className="leading-snug text-xs sm:text-sm">
                    {footer.address || DEFAULT_FOOTER.address}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white/75 border border-frameBorder rounded-[4px] p-3.5 shadow-sm">
            <h4 className="text-sm font-bold text-brandText">{t('subscribeNewsletter')}</h4>
            <p className="text-[11px] text-brandMuted mt-0.5 mb-2.5">
              First access to new loom releases &amp; private atelier previews.
            </p>
            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                required
                placeholder="Your email address..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 min-w-0 px-3 py-2 border border-frameBorder bg-white text-xs sm:text-sm rounded-l-[3px] outline-none"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="bg-accent text-white px-4 py-2 text-xs sm:text-sm font-semibold rounded-r-[3px] hover:bg-accent-hover transition-colors shrink-0"
              >
                {status === 'loading' ? '...' : t('subscribeBtn')}
              </button>
            </form>
            {status === 'done' && (
              <p className="text-xs text-emerald-800 mt-1.5 inline-flex items-center gap-1">
                <CheckCircle2 size={12} /> Thank you for subscribing!
              </p>
            )}
            {status === 'error' && (
              <p className="text-xs text-red-700 mt-1.5">
                Subscription failed. Please try again.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Legal & Official Payment Strip */}
      <div className="border-t border-frameBorder bg-white/35 py-4 text-[13px] text-brandMuted">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:pr-16 flex flex-col md:flex-row items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-xs">
            <p className="font-medium text-brandText">{footer.copyright}</p>
            <span className="hidden sm:inline text-frameBorder">|</span>
            <span>Handcrafted in Bhadohi, Uttar Pradesh</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-brandMuted mr-1 hidden sm:inline">
              Accepted Payments
            </span>
            {PAYMENT_LOGOS.map((pay) => (
              <span
                key={pay.name}
                title={pay.name}
                className="h-8 w-[50px] bg-white border border-cardBorder rounded-[4px] flex items-center justify-center overflow-hidden shadow-sm p-0.5"
              >
                <img
                  src={pay.src}
                  alt={pay.name}
                  loading="lazy"
                  className={pay.imgClass}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
