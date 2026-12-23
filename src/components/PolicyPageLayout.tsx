import React from 'react';
import Link from 'next/link';
import { Mail, Phone, ArrowRight } from 'lucide-react';
import { PolicyItem } from '@/data/catalog';

export interface PolicyHighlight {
  icon: React.ReactNode;
  title: string;
  desc: string;
}

export interface PolicyChecklistSection {
  heading: string;
  items: { label: string; detail: string }[];
}

interface PolicyPageLayoutProps {
  activeSlug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  allPolicies: PolicyItem[];
  supportPhone: string;
  supportEmail: string;
  highlights?: PolicyHighlight[];
  paragraphs?: string[];
  sections?: PolicyChecklistSection[];
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  children?: React.ReactNode;
}

export function PolicyPageLayout({
  activeSlug,
  eyebrow,
  title,
  subtitle,
  allPolicies,
  supportPhone,
  supportEmail,
  highlights,
  paragraphs,
  sections,
  primaryCta,
  secondaryCta,
  children,
}: PolicyPageLayoutProps) {
  return (
    <div className="pb-12">
      {/* Compact Header Banner */}
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-1">
            {eyebrow}
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brandText">{title}</h1>
          <p className="text-xs sm:text-sm text-brandMuted mt-1 max-w-xl mx-auto">{subtitle}</p>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-4 sm:px-6 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
        {/* Left Navigation & Support Sidebar (shows below content on mobile so primary policy text appears first) */}
        <aside className="order-2 lg:order-1 flex flex-col gap-5 lg:sticky lg:top-28">
          <div className="bg-white border border-cardBorder p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brandMuted mb-3">
              Store Policies &amp; Care
            </h2>
            <nav className="flex flex-col gap-1" aria-label="Policies Navigation">
              {allPolicies
                .filter((item) => item.enabled !== false || item.slug === activeSlug)
                .map((item) => {
                const isActive = item.slug === activeSlug;
                return (
                  <Link
                    key={item.slug}
                    href={`/pages/${item.slug}`}
                    className={`px-3 py-2.5 text-xs sm:text-[13px] font-semibold rounded-[2px] flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-accent text-white'
                        : 'text-brandText hover:bg-pageBg hover:text-accent'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <ArrowRight size={13} />}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="bg-cardBg border border-cardBorder p-4 flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brandText">
              Need Help?
            </h3>
            <p className="text-xs text-brandMuted leading-relaxed">
              Questions about an order, custom loom size, or pickup? Our specialists reply within
              24 hours.
            </p>
            <div className="flex flex-col gap-2 text-xs">
              <a
                href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 text-brandText hover:text-accent font-medium"
              >
                <Phone size={13} className="text-accent shrink-0" />
                <span>{supportPhone}</span>
              </a>
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-2 text-brandText hover:text-accent font-medium break-all"
              >
                <Mail size={13} className="text-accent shrink-0" />
                <span>{supportEmail}</span>
              </a>
            </div>
            <div className="pt-2 border-t border-cardBorder/80 flex flex-col gap-1.5 text-xs">
              <Link href="/track-order" className="text-accent font-semibold hover:underline">
                Track Your Order →
              </Link>
              <Link href="/pages/contact" className="text-accent font-semibold hover:underline">
                Contact Concierge →
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Policy Content */}
        <div className="order-1 lg:order-2 flex flex-col gap-6 min-w-0">
          {highlights && highlights.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {highlights.map((h) => (
                <div
                  key={h.title}
                  className="bg-white border border-cardBorder p-4 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    {h.icon}
                  </div>
                  <div className="min-w-0">
                    <strong className="block text-sm font-bold text-brandText">{h.title}</strong>
                    <p className="text-xs text-brandMuted mt-0.5 leading-snug">{h.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {children}

          {paragraphs && paragraphs.length > 0 && (
            <div className="bg-white border border-cardBorder p-4 sm:p-6 md:p-7 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cardBorder pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-brandText">Policy Overview</h2>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-accent">
                  Bhadohi Looms Standard
                </span>
              </div>
              <div className="space-y-3.5 text-sm sm:text-[15px] text-brandMuted leading-relaxed">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          )}

          {sections &&
            sections.map((sec) => (
              <div
                key={sec.heading}
                className="bg-white border border-cardBorder p-4 sm:p-6 md:p-7 flex flex-col gap-4"
              >
                <h3 className="text-lg font-bold text-brandText border-b border-cardBorder pb-2.5">
                  {sec.heading}
                </h3>
                <div className="divide-y divide-[#f0ece6]">
                  {sec.items.map((item, idx) => (
                    <div
                      key={item.label}
                      className="py-3 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1.5 sm:gap-4 text-xs sm:text-sm"
                    >
                      <strong className="text-brandText font-semibold">
                        <span className="text-accent mr-1.5">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        {item.label}
                      </strong>
                      <span className="text-brandMuted leading-relaxed">{item.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

          {(primaryCta || secondaryCta) && (
            <div className="bg-geometric-pattern border border-cardBorder p-5 sm:p-6 flex items-center justify-between flex-wrap gap-4">
              <div>
                <strong className="block text-base sm:text-lg font-bold text-brandText">
                  Ready to continue exploring Bhadohi Looms?
                </strong>
                <span className="text-xs text-brandMuted">
                  Every carpet ships moisture-sealed and insured. All orders are final sale.
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {secondaryCta && (
                  <Link
                    href={secondaryCta.href}
                    className="btn-outline py-2 px-5 text-xs sm:text-sm"
                  >
                    {secondaryCta.label}
                  </Link>
                )}
                {primaryCta && (
                  <Link
                    href={primaryCta.href}
                    className="btn-primary py-2 px-5 text-xs sm:text-sm"
                  >
                    {primaryCta.label}
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
