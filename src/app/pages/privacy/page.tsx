import { Database, Lock, UserCheck } from 'lucide-react';
import { getPolicyContext } from '@/lib/getPolicy';
import { PolicyPageLayout } from '@/components/PolicyPageLayout';

export const dynamic = 'force-dynamic';

export default async function PrivacyPage() {
  const { policy, allPolicies, supportPhone, supportEmail } = await getPolicyContext('privacy');
  const paragraphs = policy.content.split('\n\n').filter(Boolean);
  const icons = [<Lock key="i1" size={18} />, <Database key="i2" size={18} />, <UserCheck key="i3" size={18} />];

  return (
    <PolicyPageLayout
      activeSlug="privacy"
      eyebrow={policy.eyebrow || 'Data Protection & Trust'}
      title={policy.title}
      subtitle={
        policy.subtitle ||
        'We respect your privacy and collect only what is needed to craft, ship, and support your carpet orders.'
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
                heading: policy.sectionHeading || 'Information Practices & Your Rights',
                items: policy.sectionItems,
              },
            ]
          : undefined
      }
      primaryCta={{ label: 'Contact Privacy Desk', href: '/pages/contact' }}
      secondaryCta={{ label: 'Manage Account', href: '/account' }}
    />
  );
}
