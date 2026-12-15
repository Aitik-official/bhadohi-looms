import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';
import {
  CurrencyOption,
  DEFAULT_CURRENCIES,
  DEFAULT_LANGUAGES,
  DEFAULT_POLICIES,
  LanguageOption,
  PolicyItem,
  mergePoliciesWithDefaults,
} from '@/data/catalog';
import { StoreSettingsModel } from '@/models/StoreSettings';

const DEFAULT_TAGS = ['Hand-Knotted', 'Best Seller', 'New Arrival', 'Limited Edition'];

interface StoreSettingsDoc {
  currencies?: CurrencyOption[];
  languages?: LanguageOption[];
  tags?: string[];
  policies?: PolicyItem[];
}

async function getOrCreateSettings() {
  await connectDB();
  let doc = await StoreSettingsModel.findOne({ key: 'default' }).lean<StoreSettingsDoc | null>();
  if (!doc) {
    const created = await StoreSettingsModel.create({
      key: 'default',
      currencies: DEFAULT_CURRENCIES,
      languages: DEFAULT_LANGUAGES,
      tags: DEFAULT_TAGS,
      policies: DEFAULT_POLICIES,
    });
    doc = created.toObject() as StoreSettingsDoc;
  }
  return {
    currencies: doc.currencies?.length ? doc.currencies : DEFAULT_CURRENCIES,
    languages: doc.languages?.length ? doc.languages : DEFAULT_LANGUAGES,
    tags: doc.tags?.length ? doc.tags : DEFAULT_TAGS,
    policies: mergePoliciesWithDefaults(doc.policies),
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

    if (action === 'add_currency') {
      const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
      const label = typeof body.label === 'string' ? body.label.trim() : '';
      const symbol = typeof body.symbol === 'string' ? body.symbol.trim() : '';
      const rateFromUsd = Number(body.rateFromUsd);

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
      return NextResponse.json({
        currencies: updated?.currencies,
        languages: updated?.languages,
        tags: updated?.tags,
        policies: mergePoliciesWithDefaults(updated?.policies),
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
