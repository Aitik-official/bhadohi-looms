import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';
import {
  CommerceConfig,
  CurrencyOption,
  DEFAULT_COMMERCE_CONFIG,
  DEFAULT_CURRENCIES,
  DEFAULT_LANGUAGES,
  DEFAULT_POLICIES,
  LanguageOption,
  PolicyItem,
  mergePoliciesWithDefaults,
} from '@/data/catalog';
import { StoreSettingsModel } from '@/models/StoreSettings';
import { applyLiveFxToCurrencies, fetchLiveRatesFromInr } from '@/lib/fxRates';

const DEFAULT_TAGS = ['Hand-Knotted', 'Best Seller', 'New Arrival', 'Limited Edition'];
const FX_SYNC_TTL_MS = 24 * 60 * 60 * 1000;

interface StoreSettingsDoc {
  currencies?: CurrencyOption[];
  currenciesVersion?: number;
  fxLastSyncedAt?: string | Date | null;
  fxSource?: string;
  languages?: LanguageOption[];
  tags?: string[];
  policies?: PolicyItem[];
  commerceConfig?: Partial<CommerceConfig>;
  customTranslations?: Record<string, Record<string, string>>;
}

async function getOrCreateSettings() {
  await connectDB();
  let doc = await StoreSettingsModel.findOne({ key: 'default' }).lean<StoreSettingsDoc | null>();
  if (!doc) {
    const created = await StoreSettingsModel.create({
      key: 'default',
      currencies: DEFAULT_CURRENCIES,
      currenciesVersion: 2,
      languages: DEFAULT_LANGUAGES,
      tags: DEFAULT_TAGS,
      policies: DEFAULT_POLICIES,
    });
    doc = created.toObject() as StoreSettingsDoc;
  } else if (!doc.currenciesVersion || doc.currenciesVersion < 2) {
    const shouldSeedGlobal = !doc.currencies?.length || (doc.currencies.length === 1 && doc.currencies[0]?.code === 'INR');
    const nextCurrencies = shouldSeedGlobal ? DEFAULT_CURRENCIES : doc.currencies;
    await StoreSettingsModel.updateOne(
      { key: 'default' },
      { currencies: nextCurrencies, currenciesVersion: 2 }
    );
    doc = { ...doc, currencies: nextCurrencies, currenciesVersion: 2 };
  }

  let currencies = doc.currencies?.length ? doc.currencies : DEFAULT_CURRENCIES;
  let fxLastSyncedAt = doc.fxLastSyncedAt ? new Date(doc.fxLastSyncedAt).toISOString() : null;
  let fxSource = doc.fxSource || '';

  const isStale =
    !doc.fxLastSyncedAt || Date.now() - new Date(doc.fxLastSyncedAt).getTime() > FX_SYNC_TTL_MS;
  if (isStale) {
    const liveFx = await fetchLiveRatesFromInr();
    if (liveFx) {
      currencies = applyLiveFxToCurrencies(currencies, liveFx.ratesPerInr);
      const now = new Date();
      fxLastSyncedAt = now.toISOString();
      fxSource = liveFx.source;
      await StoreSettingsModel.updateOne(
        { key: 'default' },
        { currencies, fxLastSyncedAt: now, fxSource }
      );
    }
  }

  return {
    currencies,
    fxLastSyncedAt,
    fxSource,
    languages: doc.languages?.length ? doc.languages : DEFAULT_LANGUAGES,
    tags: doc.tags?.length ? doc.tags : DEFAULT_TAGS,
    policies: mergePoliciesWithDefaults(doc.policies),
    commerceConfig: {
      ...DEFAULT_COMMERCE_CONFIG,
      ...(doc.commerceConfig || {}),
    },
    customTranslations:
      doc.customTranslations && typeof doc.customTranslations === 'object'
        ? doc.customTranslations
        : {},
  };
}

export async function GET() {
  try {
    const settings = await getOrCreateSettings();
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({
      currencies: DEFAULT_CURRENCIES,
      languages: DEFAULT_LANGUAGES,
      commerceConfig: DEFAULT_COMMERCE_CONFIG,
      customTranslations: {},
    });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }

  try {
    await connectDB();
    const body = await req.json();
    const action = body?.action as string;
    const current = await getOrCreateSettings();

    if (action === 'sync_fx_rates') {
      const liveFx = await fetchLiveRatesFromInr();
      if (!liveFx) {
        return NextResponse.json(
          { error: 'Unable to reach live FX rate feeds right now. Stored rates kept.' },
          { status: 502 }
        );
      }
      const nextCurrencies = applyLiveFxToCurrencies(current.currencies, liveFx.ratesPerInr);
      const now = new Date();
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { currencies: nextCurrencies, fxLastSyncedAt: now, fxSource: liveFx.source },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      revalidatePath('/', 'layout');
      return NextResponse.json({
        currencies: updated?.currencies || nextCurrencies,
        languages: updated?.languages || current.languages,
        fxLastSyncedAt: now.toISOString(),
        fxSource: liveFx.source,
      });
    }

    if (action === 'add_currency') {
      const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
      const label = typeof body.label === 'string' ? body.label.trim() : '';
      const symbol = typeof body.symbol === 'string' ? body.symbol.trim() : '';
      let rateFromUsd = Number(body.rateFromUsd);

      if ((!Number.isFinite(rateFromUsd) || rateFromUsd <= 0) && code) {
        const liveFx = await fetchLiveRatesFromInr();
        const inrAnchor = current.currencies.find((c: { code: string; rateFromUsd: number }) => c.code === 'INR')?.rateFromUsd || 84;
        const perInr = liveFx?.ratesPerInr[code];
        if (perInr && perInr > 0) {
          rateFromUsd = Number((inrAnchor * perInr).toFixed(4));
        }
      }

      if (!code || code.length > 10 || !label || !symbol || !Number.isFinite(rateFromUsd) || rateFromUsd <= 0) {
        return NextResponse.json({ error: 'Valid code, label, symbol, and rate are required' }, { status: 400 });
      }
      if (current.currencies.some((c: { code: string }) => c.code === code)) {
        return NextResponse.json({ error: `Currency ${code} already exists` }, { status: 400 });
      }
      const nextCurrencies = [...current.currencies, { code, label, symbol, rateFromUsd }];
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { currencies: nextCurrencies },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      revalidatePath('/', 'layout');
      return NextResponse.json({ currencies: updated?.currencies, languages: updated?.languages });
    }

    if (action === 'delete_currency') {
      const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
      if (current.currencies.length <= 1) {
        return NextResponse.json({ error: 'At least one currency must remain' }, { status: 400 });
      }
      const nextCurrencies = current.currencies.filter((c: { code: string }) => c.code !== code);
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { currencies: nextCurrencies },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      revalidatePath('/', 'layout');
      return NextResponse.json({ currencies: updated?.currencies, languages: updated?.languages });
    }

    if (action === 'add_language') {
      const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
      const label = typeof body.label === 'string' ? body.label.trim() : '';
      if (!code || code.length > 10 || !label) {
        return NextResponse.json({ error: 'Valid language code and label are required' }, { status: 400 });
      }
      if (current.languages.some((l: { code: string }) => l.code === code)) {
        return NextResponse.json({ error: `Language ${code} already exists` }, { status: 400 });
      }
      const nextLanguages = [...current.languages, { code, label }];
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { languages: nextLanguages },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      return NextResponse.json({ currencies: updated?.currencies, languages: updated?.languages });
    }

    if (action === 'delete_language') {
      const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
      if (current.languages.length <= 1) {
        return NextResponse.json({ error: 'At least one language must remain' }, { status: 400 });
      }
      const nextLanguages = current.languages.filter((l: { code: string }) => l.code !== code);
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { languages: nextLanguages },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      return NextResponse.json({ currencies: updated?.currencies, languages: updated?.languages });
    }

    if (action === 'add_tag') {
      const tag = typeof body.tag === 'string' ? body.tag.trim() : '';
      if (!tag || tag.length > 40) {
        return NextResponse.json({ error: 'Valid tag name is required' }, { status: 400 });
      }
      if (current.tags.includes(tag)) {
        return NextResponse.json({ error: `Tag "${tag}" already exists` }, { status: 400 });
      }
      const nextTags = [...current.tags, tag];
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { tags: nextTags },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      return NextResponse.json({
        currencies: updated?.currencies,
        languages: updated?.languages,
        tags: updated?.tags,
      });
    }

    if (action === 'delete_tag') {
      const tag = typeof body.tag === 'string' ? body.tag.trim() : '';
      const nextTags = current.tags.filter((t: string) => t !== tag);
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { tags: nextTags },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      return NextResponse.json({
        currencies: updated?.currencies,
        languages: updated?.languages,
        tags: updated?.tags,
        policies: updated?.policies,
      });
    }

    if (action === 'update_policy') {
      const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
      if (!slug) {
        return NextResponse.json({ error: 'Policy slug is required' }, { status: 400 });
      }
      const nextPolicies = current.policies.map((p: PolicyItem) => {
        if (p.slug !== slug) return p;
        return {
          ...p,
          label: typeof body.label === 'string' && body.label.trim() ? body.label.trim() : p.label,
          eyebrow: typeof body.eyebrow === 'string' ? body.eyebrow.trim() : p.eyebrow,
          title: typeof body.title === 'string' && body.title.trim() ? body.title.trim() : p.title,
          subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim() : p.subtitle,
          content: typeof body.content === 'string' ? body.content : p.content,
          enabled: typeof body.enabled === 'boolean' ? body.enabled : p.enabled,
          highlights: Array.isArray(body.highlights)
            ? body.highlights.map((h: Record<string, unknown>) => ({
                title: String(h.title || '').trim(),
                desc: String(h.desc || '').trim(),
              }))
            : p.highlights,
          sectionHeading:
            typeof body.sectionHeading === 'string' ? body.sectionHeading.trim() : p.sectionHeading,
          sectionItems: Array.isArray(body.sectionItems)
            ? body.sectionItems
                .map((s: Record<string, unknown>) => ({
                  label: String(s.label || '').trim(),
                  detail: String(s.detail || '').trim(),
                }))
                .filter((s: { label: string; detail: string }) => s.label || s.detail)
            : p.sectionItems,
          faqItems: Array.isArray(body.faqItems)
            ? body.faqItems
                .map((f: Record<string, unknown>) => ({
                  category: String(f.category || 'General').trim(),
                  q: String(f.q || '').trim(),
                  a: String(f.a || '').trim(),
                }))
                .filter((f: { q: string; a: string }) => f.q || f.a)
            : p.faqItems,
        };
      });
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { policies: nextPolicies },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      revalidatePath('/', 'layout');
      return NextResponse.json({
        currencies: updated?.currencies,
        languages: updated?.languages,
        tags: updated?.tags,
        policies: mergePoliciesWithDefaults(updated?.policies),
      });
    }

    if (action === 'update_commerce_config') {
      const cfg = (body.commerceConfig || {}) as Partial<CommerceConfig>;
      const nextCommerce: CommerceConfig = {
        shippingFeeInr: Math.max(0, Number(cfg.shippingFeeInr ?? current.commerceConfig.shippingFeeInr) || 0),
        freeShippingThresholdInr: Math.max(
          0,
          Number(cfg.freeShippingThresholdInr ?? current.commerceConfig.freeShippingThresholdInr) || 0
        ),
        deliveryWindowText:
          typeof cfg.deliveryWindowText === 'string' && cfg.deliveryWindowText.trim()
            ? cfg.deliveryWindowText.trim()
            : current.commerceConfig.deliveryWindowText,
        codFeeInr: Math.max(0, Number(cfg.codFeeInr ?? current.commerceConfig.codFeeInr) || 0),
        codEnabled: typeof cfg.codEnabled === 'boolean' ? cfg.codEnabled : current.commerceConfig.codEnabled,
        upiEnabled: typeof cfg.upiEnabled === 'boolean' ? cfg.upiEnabled : current.commerceConfig.upiEnabled,
        cardEnabled: typeof cfg.cardEnabled === 'boolean' ? cfg.cardEnabled : current.commerceConfig.cardEnabled,
        rugPadPriceInr: Math.max(0, Number(cfg.rugPadPriceInr ?? current.commerceConfig.rugPadPriceInr) || 0),
        textureSwatchPriceInr: Math.max(
          0,
          Number(cfg.textureSwatchPriceInr ?? current.commerceConfig.textureSwatchPriceInr) || 0
        ),
        gstRatePercent: Math.max(
          0,
          Math.min(28, Number(cfg.gstRatePercent ?? current.commerceConfig.gstRatePercent) || 0)
        ),
        storeGstin:
          typeof cfg.storeGstin === 'string'
            ? cfg.storeGstin.trim().toUpperCase().slice(0, 20)
            : current.commerceConfig.storeGstin,
        requireReviewApproval:
          typeof cfg.requireReviewApproval === 'boolean'
            ? cfg.requireReviewApproval
            : current.commerceConfig.requireReviewApproval,
      };
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { commerceConfig: nextCommerce },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      revalidatePath('/', 'layout');
      return NextResponse.json({
        commerceConfig: { ...DEFAULT_COMMERCE_CONFIG, ...(updated?.commerceConfig || {}) },
        currencies: updated?.currencies,
        languages: updated?.languages,
      });
    }

    if (action === 'save_translations') {
      const langCode = typeof body.langCode === 'string' ? body.langCode.trim().toUpperCase() : '';
      const entries =
        body.translations && typeof body.translations === 'object' && !Array.isArray(body.translations)
          ? (body.translations as Record<string, unknown>)
          : null;
      if (!langCode || !entries) {
        return NextResponse.json({ error: 'Valid langCode and translations map required' }, { status: 400 });
      }
      const cleaned: Record<string, string> = {};
      for (const [k, v] of Object.entries(entries)) {
        if (typeof v === 'string' && v.trim()) {
          cleaned[k] = v.trim();
        }
      }
      const nextTranslations = {
        ...current.customTranslations,
        [langCode]: cleaned,
      };
      const updated = await StoreSettingsModel.findOneAndUpdate(
        { key: 'default' },
        { customTranslations: nextTranslations },
        { new: true, upsert: true }
      ).lean<StoreSettingsDoc | null>();
      revalidatePath('/', 'layout');
      return NextResponse.json({
        customTranslations: updated?.customTranslations || nextTranslations,
        currencies: updated?.currencies,
        languages: updated?.languages,
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update settings' },
      { status: 500 }
    );
  }
}
