'use client';

import React, { useState } from 'react';
import {
  CommerceConfig,
  DEFAULT_SITE_MEDIA,
  LanguageOption,
  SiteMediaData,
} from '@/data/catalog';
import { TRANSLATIONS } from '@/lib/i18n';
import { Plus, Trash2 } from 'lucide-react';

export function AdminCommerceSettingsCard({
  commerceConfig,
  onSave,
}: {
  commerceConfig: CommerceConfig;
  onSave: (cfg: CommerceConfig) => Promise<boolean>;
}) {
  const [form, setForm] = useState<CommerceConfig>(commerceConfig);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const ok = await onSave(form);
    setSaving(false);
    setMsg(ok ? 'Storefront shipping, payment, GST & add-on pricing saved!' : 'Failed to save.');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-cardBorder p-4 sm:p-6 space-y-4 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cardBorder pb-3">
        <div>
          <h2 className="text-base font-bold">Checkout, Shipping, GST &amp; Add-On Pricing Rules</h2>
          <p className="text-[11px] text-brandMuted mt-0.5">
            Controls live shipping fees, COD charges, carpet pad/swatch add-ons, GST tax rate, and payment methods across Checkout &amp; Invoices.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary py-2 px-4 text-xs shrink-0">
          {saving ? 'Saving...' : 'Save Commerce Rules'}
        </button>
      </div>

      {msg && (
        <p className="text-xs bg-pageBg border border-cardBorder px-3 py-2 text-brandText">
          {msg}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            Shipping Fee (INR ₹)
          </label>
          <input
            type="number"
            min="0"
            value={form.shippingFeeInr}
            onChange={(e) => setForm({ ...form, shippingFeeInr: Number(e.target.value) || 0 })}
            className="w-full min-w-0 p-2 border border-frameBorder"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            Free Shipping Above (₹)
          </label>
          <input
            type="number"
            min="0"
            value={form.freeShippingThresholdInr}
            onChange={(e) =>
              setForm({ ...form, freeShippingThresholdInr: Number(e.target.value) || 0 })
            }
            className="w-full min-w-0 p-2 border border-frameBorder"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            COD Fee (INR ₹)
          </label>
          <input
            type="number"
            min="0"
            value={form.codFeeInr}
            onChange={(e) => setForm({ ...form, codFeeInr: Number(e.target.value) || 0 })}
            className="w-full min-w-0 p-2 border border-frameBorder"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            GST Tax Rate (%)
          </label>
          <input
            type="number"
            min="0"
            max="28"
            step="0.5"
            value={form.gstRatePercent}
            onChange={(e) => setForm({ ...form, gstRatePercent: Number(e.target.value) || 0 })}
            className="w-full min-w-0 p-2 border border-frameBorder"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            Non-Slip Carpet Pad (₹)
          </label>
          <input
            type="number"
            min="0"
            value={form.rugPadPriceInr}
            onChange={(e) => setForm({ ...form, rugPadPriceInr: Number(e.target.value) || 0 })}
            className="w-full min-w-0 p-2 border border-frameBorder"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            12×12&quot; Swatch Price (₹)
          </label>
          <input
            type="number"
            min="0"
            value={form.textureSwatchPriceInr}
            onChange={(e) =>
              setForm({ ...form, textureSwatchPriceInr: Number(e.target.value) || 0 })
            }
            className="w-full min-w-0 p-2 border border-frameBorder"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            Store GSTIN (on Invoices)
          </label>
          <input
            type="text"
            placeholder="09AAACB1234F1Z5"
            value={form.storeGstin}
            onChange={(e) => setForm({ ...form, storeGstin: e.target.value.toUpperCase() })}
            className="w-full min-w-0 p-2 border border-frameBorder uppercase"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-brandMuted mb-1">
            Delivery Estimate Text
          </label>
          <input
            type="text"
            value={form.deliveryWindowText}
            onChange={(e) => setForm({ ...form, deliveryWindowText: e.target.value })}
            className="w-full min-w-0 p-2 border border-frameBorder"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 pt-1 text-xs">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.upiEnabled}
            onChange={(e) => setForm({ ...form, upiEnabled: e.target.checked })}
          />
          <span>Enable UPI Payments</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.cardEnabled}
            onChange={(e) => setForm({ ...form, cardEnabled: e.target.checked })}
          />
          <span>Enable Card Payments</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.codEnabled}
            onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
          />
          <span>Enable Cash on Delivery (COD)</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.requireReviewApproval}
            onChange={(e) => setForm({ ...form, requireReviewApproval: e.target.checked })}
          />
          <span>Hold New Reviews for Admin Approval</span>
        </label>
      </div>
    </form>
  );
}

const ALL_TRANSLATION_KEYS = Object.keys(TRANSLATIONS.EN) as (keyof typeof TRANSLATIONS.EN)[];

export function AdminTranslationsCard({
  languages,
  customTranslations,
  onSaveTranslations,
}: {
  languages: LanguageOption[];
  customTranslations: Record<string, Record<string, string>>;
  onSaveTranslations: (langCode: string, map: Record<string, string>) => Promise<boolean>;
}) {
  const [selectedLang, setSelectedLang] = useState(languages[0]?.code || 'EN');
  const [searchKey, setSearchKey] = useState('');
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>(customTranslations);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const currentMap = drafts[selectedLang] || customTranslations[selectedLang] || {};
  const visibleKeys = ALL_TRANSLATION_KEYS.filter((k) => {
    if (!searchKey.trim()) return true;
    const q = searchKey.toLowerCase();
    return (
      k.toLowerCase().includes(q) ||
      TRANSLATIONS.EN[k].toLowerCase().includes(q) ||
      (currentMap[k] || '').toLowerCase().includes(q)
    );
  });

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    const ok = await onSaveTranslations(selectedLang, currentMap);
    setSaving(false);
    setMsg(ok ? `Saved ${selectedLang} translation dictionary!` : 'Failed to save translations.');
  };

  return (
    <div className="bg-white border border-cardBorder p-4 sm:p-6 space-y-4 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cardBorder pb-3">
        <div>
          <h2 className="text-base font-bold">Storefront Translation Dictionary Editor</h2>
          <p className="text-[11px] text-brandMuted mt-0.5">
            Customize labels for EN, HI, or any new language added above (missing keys gracefully fall back to EN/HI).
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-primary py-2 px-4 text-xs shrink-0"
        >
          {saving ? 'Saving...' : `Save ${selectedLang} Dictionary`}
        </button>
      </div>

      {msg && (
        <p className="text-xs bg-pageBg border border-cardBorder px-3 py-2 text-brandText">
          {msg}
        </p>
      )}

      <div className="flex flex-wrap gap-2 items-center">
        <select
          value={selectedLang}
          onChange={(e) => setSelectedLang(e.target.value)}
          className="p-2 border border-frameBorder text-xs bg-white font-semibold"
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code}>
              {l.code} — {l.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search translation key or English phrase..."
          value={searchKey}
          onChange={(e) => setSearchKey(e.target.value)}
          className="flex-1 min-w-[200px] p-2 border border-frameBorder text-xs"
        />
      </div>

      <div className="max-h-80 overflow-y-auto border border-cardBorder divide-y divide-[#f0ece6] text-xs">
        {visibleKeys.map((k) => (
          <div key={k} className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
            <div className="min-w-0">
              <code className="text-[10px] text-accent font-mono block">{k}</code>
              <span className="text-brandMuted">{TRANSLATIONS.EN[k]}</span>
            </div>
            <input
              type="text"
              placeholder={
                selectedLang === 'HI'
                  ? TRANSLATIONS.HI[k] || TRANSLATIONS.EN[k]
                  : TRANSLATIONS.EN[k]
              }
              value={currentMap[k] ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                setDrafts((prev) => ({
                  ...prev,
                  [selectedLang]: {
                    ...(prev[selectedLang] || customTranslations[selectedLang] || {}),
                    [k]: val,
                  },
                }));
              }}
              className="w-full min-w-0 p-1.5 border border-frameBorder bg-white text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminExtendedCmsSection({
  siteMedia,
  setSiteMedia,
  onUploadImage,
  uploadingField = null,
}: {
  siteMedia: SiteMediaData;
  setSiteMedia: (next: SiteMediaData) => void;
  onUploadImage: (file: File, fieldKey: string) => Promise<string | null>;
  uploadingField?: string | null;
}) {
  const branding = siteMedia.branding || DEFAULT_SITE_MEDIA.branding!;
  const heroCtas = siteMedia.heroCtas || DEFAULT_SITE_MEDIA.heroCtas!;
  const aboutPage = siteMedia.aboutPage || DEFAULT_SITE_MEDIA.aboutPage!;
  const contactConfig = siteMedia.contactConfig || DEFAULT_SITE_MEDIA.contactConfig!;
  const sizeGuideConfig = siteMedia.sizeGuideConfig || DEFAULT_SITE_MEDIA.sizeGuideConfig!;
  const whyChooseUs = siteMedia.whyChooseUsSection || DEFAULT_SITE_MEDIA.whyChooseUsSection!;
  const whyItems =
    whyChooseUs.items && whyChooseUs.items.length > 0
      ? whyChooseUs.items
      : DEFAULT_SITE_MEDIA.whyChooseUsSection?.items || [];
  const quickLinks =
    siteMedia.quickLinks && siteMedia.quickLinks.length > 0
      ? siteMedia.quickLinks
      : DEFAULT_SITE_MEDIA.quickLinks!;
  const marqueeItems =
    siteMedia.marqueeItems && siteMedia.marqueeItems.length > 0
      ? siteMedia.marqueeItems
      : DEFAULT_SITE_MEDIA.marqueeItems!;

  return (
    <div className="flex flex-col gap-5">
      <datalist id="cms-route-suggestions">
        <option value="/collections/all" />
        <option value="/collections/living-room-carpets" />
        <option value="/collections/modern-carpets" />
        <option value="/collections/traditional-carpets" />
        <option value="/collections/wool-carpets" />
        <option value="/pages/custom-carpets" />
        <option value="/pages/size-guide" />
        <option value="/pages/about-us" />
        <option value="/pages/contact" />
        <option value="/pages/wishlist" />
        <option value="/blogs/news" />
        <option value="/track-order" />
      </datalist>

      <div className="bg-pageBg/80 border-l-4 border-accent px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.09em] text-accent">
          Part IV — Why Choose Us, Branding, SEO, Hero CTAs, Offer Timer &amp; Static Pages CMS
        </span>
        <span className="text-xs text-brandMuted">Global site copy &amp; rates</span>
      </div>

      {/* Why Choose Us (Homepage Section 07 Features) */}
      <div className="border border-cardBorder p-4 sm:p-5 space-y-3 bg-white text-xs">
        <h3 className="text-base font-bold border-b border-cardBorder pb-2">
          Why Choose Us Showcase (4 Homepage Feature Cards)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Section Eyebrow</label>
            <input
              type="text"
              value={whyChooseUs.eyebrow || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  whyChooseUsSection: { ...whyChooseUs, eyebrow: e.target.value, items: whyItems },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Section Heading</label>
            <input
              type="text"
              value={whyChooseUs.title || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  whyChooseUsSection: { ...whyChooseUs, title: e.target.value, items: whyItems },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-brandMuted mb-1">Section Subtitle</label>
            <input
              type="text"
              value={whyChooseUs.subtitle || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  whyChooseUsSection: { ...whyChooseUs, subtitle: e.target.value, items: whyItems },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {whyItems.map((feat, fIdx) => (
            <div key={fIdx} className="border border-cardBorder bg-pageBg/40 p-3 space-y-2">
              <span className="text-[10px] font-bold uppercase text-accent">Feature #{fIdx + 1}</span>
              <input
                type="text"
                placeholder="Feature Title"
                value={feat.title}
                onChange={(e) => {
                  const next = whyItems.map((it, i) =>
                    i === fIdx ? { ...it, title: e.target.value } : it
                  );
                  setSiteMedia({
                    ...siteMedia,
                    whyChooseUsSection: { ...whyChooseUs, items: next },
                  });
                }}
                className="w-full p-1.5 border border-frameBorder bg-white font-semibold"
              />
              <textarea
                rows={3}
                placeholder="Feature Description"
                value={feat.desc}
                onChange={(e) => {
                  const next = whyItems.map((it, i) =>
                    i === fIdx ? { ...it, desc: e.target.value } : it
                  );
                  setSiteMedia({
                    ...siteMedia,
                    whyChooseUsSection: { ...whyChooseUs, items: next },
                  });
                }}
                className="w-full p-1.5 border border-frameBorder bg-white"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Branding & SEO */}
      <div className="border border-cardBorder p-4 sm:p-5 space-y-3 bg-white">
        <h3 className="text-base font-bold border-b border-cardBorder pb-2">
          Store Branding &amp; Global SEO Metadata
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Brand Display Name</label>
            <input
              type="text"
              value={branding.brandName || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, branding: { ...branding, brandName: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Brand Tagline</label>
            <input
              type="text"
              value={branding.tagline || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, branding: { ...branding, tagline: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Logo Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={branding.logoUrl || ''}
                onChange={(e) =>
                  setSiteMedia({ ...siteMedia, branding: { ...branding, logoUrl: e.target.value } })
                }
                className="flex-1 min-w-0 p-2 border border-frameBorder"
              />
              <label className="btn-outline py-1.5 px-3 text-[11px] cursor-pointer shrink-0">
                {uploadingField === 'cms-logo' ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const url = await onUploadImage(f, 'cms-logo');
                      if (url) {
                        setSiteMedia({ ...siteMedia, branding: { ...branding, logoUrl: url } });
                      }
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Favicon Icon URL (Optional)</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://... (uses Bhadohi Looms diamond if blank)"
                value={branding.faviconUrl || ''}
                onChange={(e) =>
                  setSiteMedia({ ...siteMedia, branding: { ...branding, faviconUrl: e.target.value } })
                }
                className="flex-1 min-w-0 p-2 border border-frameBorder"
              />
              <label className="btn-outline py-1.5 px-3 text-[11px] cursor-pointer shrink-0">
                {uploadingField === 'cms-favicon' ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const url = await onUploadImage(f, 'cms-favicon');
                      if (url) {
                        setSiteMedia({ ...siteMedia, branding: { ...branding, faviconUrl: url } });
                      }
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">SEO Browser Title</label>
            <input
              type="text"
              value={branding.seoTitle || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, branding: { ...branding, seoTitle: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">SEO Meta Description</label>
            <input
              type="text"
              value={branding.seoDescription || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  branding: { ...branding, seoDescription: e.target.value },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
        </div>
      </div>

      {/* Hero CTAs & Countdown Timer */}
      <div className="border border-cardBorder p-4 sm:p-5 space-y-3 bg-white">
        <h3 className="text-base font-bold border-b border-cardBorder pb-2">
          Hero CTA Buttons &amp; Offer Countdown Target
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Hero Primary CTA</label>
            <input
              type="text"
              value={heroCtas.primaryLabel || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, heroCtas: { ...heroCtas, primaryLabel: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Primary Link</label>
            <input
              type="text"
              list="cms-route-suggestions"
              value={heroCtas.primaryLink || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, heroCtas: { ...heroCtas, primaryLink: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Hero Secondary CTA</label>
            <input
              type="text"
              value={heroCtas.secondaryLabel || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, heroCtas: { ...heroCtas, secondaryLabel: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Secondary Link</label>
            <input
              type="text"
              list="cms-route-suggestions"
              value={heroCtas.secondaryLink || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, heroCtas: { ...heroCtas, secondaryLink: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Offer Ends At</label>
            <div className="flex gap-1.5">
              <input
                type="datetime-local"
                value={(siteMedia.offer.offerEndAt || '').slice(0, 16)}
                onChange={(e) =>
                  setSiteMedia({
                    ...siteMedia,
                    offer: { ...siteMedia.offer, offerEndAt: e.target.value },
                  })
                }
                className="flex-1 min-w-0 p-2 border border-frameBorder"
              />
              {siteMedia.offer.offerEndAt && (
                <button
                  type="button"
                  onClick={() =>
                    setSiteMedia({
                      ...siteMedia,
                      offer: { ...siteMedia.offer, offerEndAt: '' },
                    })
                  }
                  className="btn-outline px-2 text-[11px] shrink-0"
                  title="Clear target date (uses default rolling countdown)"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Offer CTA Label</label>
            <input
              type="text"
              value={siteMedia.offer.ctaLabel || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  offer: { ...siteMedia.offer, ctaLabel: e.target.value },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-brandMuted mb-1">Offer CTA Link</label>
            <input
              type="text"
              list="cms-route-suggestions"
              value={siteMedia.offer.ctaLink || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  offer: { ...siteMedia.offer, ctaLink: e.target.value },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
        </div>
      </div>

      {/* Marquee & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="border border-cardBorder p-4 sm:p-5 space-y-2.5 bg-white text-xs">
          <div className="flex items-center justify-between border-b border-cardBorder pb-2">
            <h3 className="text-base font-bold">Marquee Ticker Phrases</h3>
            <button
              type="button"
              onClick={() =>
                setSiteMedia({
                  ...siteMedia,
                  marqueeItems: [...marqueeItems, 'Handcrafted in Bhadohi'],
                })
              }
              className="btn-outline py-1 px-2.5 text-[11px]"
            >
              <Plus size={12} /> Add Phrase
            </button>
          </div>
          {marqueeItems.map((m, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                type="text"
                value={m}
                onChange={(e) => {
                  const next = [...marqueeItems];
                  next[idx] = e.target.value;
                  setSiteMedia({ ...siteMedia, marqueeItems: next });
                }}
                className="flex-1 min-w-0 p-2 border border-frameBorder"
              />
              {marqueeItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSiteMedia({
                      ...siteMedia,
                      marqueeItems: marqueeItems.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-brandMuted hover:text-red-700"
                  title="Remove phrase"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="border border-cardBorder p-4 sm:p-5 space-y-2.5 bg-white text-xs">
          <div className="flex items-center justify-between border-b border-cardBorder pb-2">
            <h3 className="text-base font-bold">Footer Quick Links (Column 3)</h3>
            <button
              type="button"
              onClick={() =>
                setSiteMedia({
                  ...siteMedia,
                  quickLinks: [...quickLinks, { label: 'New Link', href: '/collections/all' }],
                })
              }
              className="btn-outline py-1 px-2.5 text-[11px]"
            >
              <Plus size={12} /> Add Link
            </button>
          </div>
          {quickLinks.map((ql, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="Label"
                value={ql.label}
                onChange={(e) => {
                  const next = [...quickLinks];
                  next[idx] = { ...ql, label: e.target.value };
                  setSiteMedia({ ...siteMedia, quickLinks: next });
                }}
                className="flex-1 min-w-0 p-1.5 border border-frameBorder"
              />
              <input
                type="text"
                list="cms-route-suggestions"
                placeholder="/pages/..."
                value={ql.href}
                onChange={(e) => {
                  const next = [...quickLinks];
                  next[idx] = { ...ql, href: e.target.value };
                  setSiteMedia({ ...siteMedia, quickLinks: next });
                }}
                className="flex-1 min-w-0 p-1.5 border border-frameBorder"
              />
              {quickLinks.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSiteMedia({
                      ...siteMedia,
                      quickLinks: quickLinks.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-brandMuted hover:text-red-700"
                  title="Remove link"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* About, Contact & Size Guide Copy */}
      <div className="border border-cardBorder p-4 sm:p-5 space-y-3 bg-white text-xs">
        <h3 className="text-base font-bold border-b border-cardBorder pb-2">
          About Us, Contact Hours &amp; Size Guide Copy
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-brandMuted mb-1">About Page Eyebrow</label>
            <input
              type="text"
              value={aboutPage.eyebrow || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, aboutPage: { ...aboutPage, eyebrow: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">About Page Title</label>
            <input
              type="text"
              value={aboutPage.title || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, aboutPage: { ...aboutPage, title: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">About Heritage Heading</label>
            <input
              type="text"
              value={aboutPage.heading || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, aboutPage: { ...aboutPage, heading: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">Contact Support Hours</label>
            <input
              type="text"
              value={contactConfig.supportHours || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  contactConfig: { ...contactConfig, supportHours: e.target.value },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">About Heritage Paragraph 1</label>
            <textarea
              rows={2}
              value={aboutPage.body1 || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, aboutPage: { ...aboutPage, body1: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div>
            <label className="block font-semibold text-brandMuted mb-1">About Heritage Paragraph 2</label>
            <textarea
              rows={2}
              value={aboutPage.body2 || ''}
              onChange={(e) =>
                setSiteMedia({ ...siteMedia, aboutPage: { ...aboutPage, body2: e.target.value } })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-brandMuted mb-1">Size Guide Golden Rule</label>
            <input
              type="text"
              value={sizeGuideConfig.goldenRule || ''}
              onChange={(e) =>
                setSiteMedia({
                  ...siteMedia,
                  sizeGuideConfig: { ...sizeGuideConfig, goldenRule: e.target.value },
                })
              }
              className="w-full min-w-0 p-2 border border-frameBorder"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
