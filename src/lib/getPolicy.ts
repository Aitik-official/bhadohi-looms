import { connectDB } from '@/lib/mongodb';
import {
  DEFAULT_FOOTER,
  DEFAULT_POLICIES,
  PolicyItem,
  SiteMediaData,
  mergePoliciesWithDefaults,
} from '@/data/catalog';
import { StoreSettingsModel } from '@/models/StoreSettings';
import { SiteMediaModel } from '@/models/SiteMedia';

export interface PolicyContextData {
  policy: PolicyItem;
  allPolicies: PolicyItem[];
  supportPhone: string;
  supportEmail: string;
}

export async function getPolicyBySlug(slug: string): Promise<PolicyItem> {
  const fallback = DEFAULT_POLICIES.find((p) => p.slug === slug) || DEFAULT_POLICIES[0];
  try {
    await connectDB();
    const doc = await StoreSettingsModel.findOne({ key: 'default' }).lean<{
      policies?: PolicyItem[];
    } | null>();
    const merged = mergePoliciesWithDefaults(doc?.policies);
    return merged.find((p) => p.slug === slug) || fallback;
  } catch {
    return fallback;
  }
}

export async function getPolicyContext(slug: string): Promise<PolicyContextData> {
  const fallback = DEFAULT_POLICIES.find((p) => p.slug === slug) || DEFAULT_POLICIES[0];
  let allPolicies: PolicyItem[] = DEFAULT_POLICIES;
  let supportPhone = DEFAULT_FOOTER.phone;
  let supportEmail = DEFAULT_FOOTER.email;

  try {
    await connectDB();
    const [settingsDoc, mediaDoc] = await Promise.all([
      StoreSettingsModel.findOne({ key: 'default' }).lean<{ policies?: PolicyItem[] } | null>(),
      SiteMediaModel.findOne({ key: 'default' }).lean<SiteMediaData | null>(),
    ]);
    if (Array.isArray(settingsDoc?.policies) && settingsDoc.policies.length > 0) {
      allPolicies = mergePoliciesWithDefaults(settingsDoc.policies);
    }
    if (mediaDoc?.footer?.phone) supportPhone = mediaDoc.footer.phone;
    if (mediaDoc?.footer?.email) supportEmail = mediaDoc.footer.email;
  } catch {
    // static fallback
  }

  const policy = allPolicies.find((p) => p.slug === slug) || fallback;
  return { policy, allPolicies, supportPhone, supportEmail };
}
