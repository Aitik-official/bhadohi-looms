'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Facebook, Instagram, Linkedin, Twitter, Phone, Mail, MapPin } from 'lucide-react';
import { DEFAULT_FOOTER, DEFAULT_POLICIES, PolicyItem } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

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
    <footer className="bg-geometric-pattern bg-footerBg border-t border-cardBorder pt-10 md:pt-12 text-brandText">
      <div className="max-w-site mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_0.9fr_1fr_1.3fr] gap-8 pb-8">
        {/* Col 1 */}
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <img src="/logo.svg" alt="Bhadohi Looms" className="h-12 w-auto object-contain" />
          </div>
          <p className="text-sm text-brandMuted mb-5 max-w-[320px] leading-relaxed">
            {footer.description}
          </p>
          <p className="text-sm font-bold mb-2.5">Follow Us</p>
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
                className="w-[34px] h-[34px] border border-frameBorder bg-white/65 flex items-center justify-center transition-colors hover:bg-accent hover:border-accent hover:text-white"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Col 2 */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">{t('usefulLinks')}</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-brandMuted">
            <li>
              <Link href="/pages/contact" className="hover:text-accent">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/collections/wool-rugs" className="hover:text-accent">
                Wool Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/traditional-rugs" className="hover:text-accent">
                Traditional Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/modern-rugs" className="hover:text-accent">
                Modern Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/hand-knotted-rugs" className="hover:text-accent">
                Hand Knotted Rugs
              </Link>
            </li>
            <li>
              <Link href="/collections/living-room-rugs" className="hover:text-accent">
                Living Room Rugs
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3 */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">{t('quickLinks')}</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-brandMuted">
            <li>
              <Link href="/" className="hover:text-accent">
                Home Page
              </Link>
            </li>
            <li>
              <Link href="/pages/about-us" className="hover:text-accent">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/collections/all" className="hover:text-accent">
                Shop Now
              </Link>
            </li>
            <li>
              <Link href="/pages/wishlist" className="hover:text-accent">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/blogs/news" className="hover:text-accent">
                Our Blog
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-accent">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/pages/custom-rugs" className="hover:text-accent">
                Custom Rugs
              </Link>
            </li>
            <li>
              <Link href="/pages/size-guide" className="hover:text-accent">
                Carpet Size Guide
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4 — Policies */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Policies</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-brandMuted">
            {policies.map((pol) => (
              <li key={pol.slug}>
                <Link href={`/pages/${pol.slug}`} className="hover:text-accent">
                  {pol.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 5 */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">{t('contactUs')}</h4>
          <div className="flex items-center gap-2 text-sm text-brandMuted mb-2">
            <Phone size={15} />
            <span>{footer.phone}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-brandMuted mb-2">
            <Mail size={15} className="shrink-0" />
            <span>{footer.email}</span>
          </div>
          {(footer.address || DEFAULT_FOOTER.address) && (
            <div className="flex items-start gap-2 text-sm text-brandMuted mb-5">
              <MapPin size={15} className="shrink-0 mt-1" />
              <span className="leading-snug">{footer.address || DEFAULT_FOOTER.address}</span>
            </div>
          )}
          <h4 className="text-base font-bold mb-2.5">{t('subscribeNewsletter')}</h4>
          <form onSubmit={handleSubscribe} className="flex">
            <input
              type="email"
              required
              placeholder="Your email address..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2.5 border border-frameBorder bg-white text-sm outline-none"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="bg-accent text-white px-4 py-2.5 text-sm font-semibold hover:bg-accent-hover"
            >
              {status === 'loading' ? '...' : t('subscribeBtn')}
            </button>
          </form>
          {status === 'done' && (
            <p className="text-xs text-green-700 mt-1.5">Thank you for subscribing!</p>
          )}
          {status === 'error' && (
            <p className="text-xs text-red-700 mt-1.5">Subscription failed. Please try again.</p>
          )}
        </div>
      </div>

      <div className="border-t border-frameBorder py-4 text-[13px] text-brandMuted">
        <div className="max-w-site mx-auto px-6 flex items-center justify-between gap-4 flex-wrap">
          <p>{footer.copyright}</p>
          <div className="flex gap-2.5 flex-wrap items-center">
            {/* VISA */}
            <span className="h-9 px-3 bg-white border border-cardBorder rounded-[4px] flex items-center justify-center shadow-sm" aria-label="Visa">
              <svg width="38" height="14" viewBox="0 0 32 11" fill="none">
                <text x="0" y="10" fill="#1A1F71" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="12" fontStyle="italic">VISA</text>
              </svg>
            </span>
            {/* Mastercard */}
            <span className="h-9 px-3 bg-white border border-cardBorder rounded-[4px] flex items-center justify-center shadow-sm" aria-label="Mastercard">
              <svg width="30" height="19" viewBox="0 0 26 16" fill="none">
                <circle cx="9" cy="8" r="6.5" fill="#EB001B" />
                <circle cx="17" cy="8" r="6.5" fill="#F79E1B" fillOpacity="0.88" />
              </svg>
            </span>
            {/* UPI */}
            <span className="h-9 px-3 bg-white border border-cardBorder rounded-[4px] flex items-center justify-center shadow-sm" aria-label="UPI">
              <img src="/payments/upi.png" alt="UPI" className="h-6 w-auto object-contain" />
            </span>
            {/* RuPay */}
            <span className="h-9 px-3 bg-white border border-cardBorder rounded-[4px] flex items-center justify-center shadow-sm" aria-label="RuPay">
              <img src="/payments/rupay.png" alt="RuPay" className="h-5 w-auto object-contain" />
            </span>
            {/* Apple Pay */}
            <span className="h-9 px-3 bg-white border border-cardBorder rounded-[4px] flex items-center justify-center shadow-sm" aria-label="Apple Pay">
              <img src="/payments/apple-pay.png" alt="Apple Pay" className="h-6 w-auto object-contain" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
