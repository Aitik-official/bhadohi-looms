import { Award, CheckCircle2, FileText } from 'lucide-react';
import { getPolicyContext } from '@/lib/getPolicy';
import { PolicyPageLayout } from '@/components/PolicyPageLayout';

export const dynamic = 'force-dynamic';

export default async function TermsPage() {
  const { policy, allPolicies, supportPhone, supportEmail } = await getPolicyContext('terms');
  const paragraphs = policy.content.split('\n\n').filter(Boolean);
  const icons = [<Award key="i1" size={18} />, <CheckCircle2 key="i2" size={18} />, <FileText key="i3" size={18} />];

  return (
    <PolicyPageLayout
      activeSlug="terms"
      eyebrow={policy.eyebrow || 'Storefront Agreement'}
      title={policy.title}
      subtitle={
        policy.subtitle ||
        'Clear terms covering order fulfillment, authentic hand-crafted variations, pricing, and trial guarantees.'
      }
      allPolicies={allPolicies}
      supportPhone={supportPhone}
      supportEmail={supportEmail}
      highlights={(policy.highlights || []).map((h, idx) => ({
        icon: icons[idx % icons.length],
        title: h.title,
        desc: h.desc,
      }))}
      paragraphs={paragraphs}
      sections={
        policy.sectionItems && policy.sectionItems.length > 0
          ? [
              {
                heading: policy.sectionHeading || 'Key Order & Craftsmanship Terms',
                items: policy.sectionItems,
              },
            ]
          : undefined
      }
      primaryCta={{ label: 'Shop Collections', href: '/collections/all' }}
      secondaryCta={{ label: 'View Returns Policy', href: '/pages/returns' }}
    />
  );
}
