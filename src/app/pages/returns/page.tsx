import { CalendarCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { getPolicyContext } from '@/lib/getPolicy';
import { PolicyPageLayout } from '@/components/PolicyPageLayout';

export const dynamic = 'force-dynamic';

export default async function ReturnsPage() {
  const { policy, allPolicies, supportPhone, supportEmail } = await getPolicyContext('returns');
  const paragraphs = policy.content.split('\n\n').filter(Boolean);
  const icons = [<CalendarCheck key="i1" size={18} />, <RefreshCw key="i2" size={18} />, <ShieldCheck key="i3" size={18} />];

  return (
    <PolicyPageLayout
      activeSlug="returns"
      eyebrow={policy.eyebrow || 'Risk-Free Home Trial'}
      title={policy.title}
      subtitle={
        policy.subtitle ||
        'Live with your carpet for 30 days at home. Need a different size or weave? Request a complimentary pickup.'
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
                heading: policy.sectionHeading || 'How to Request a Return or Exchange',
                items: policy.sectionItems,
              },
            ]
          : undefined
      }
      primaryCta={{ label: 'Request a Return', href: '/pages/contact' }}
      secondaryCta={{ label: 'Room Size Guide', href: '/pages/size-guide' }}
    />
  );
}
