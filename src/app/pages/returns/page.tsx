import { CalendarCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { getPolicyContext } from '@/lib/getPolicy';
import { PolicyPageLayout } from '@/components/PolicyPageLayout';

export const revalidate = 60;

export default async function ReturnsPage() {
  const { policy, allPolicies, supportPhone, supportEmail } = await getPolicyContext('returns');
  const paragraphs = policy.content.split('\n\n').filter(Boolean);
  const icons = [<CalendarCheck key="i1" size={18} />, <RefreshCw key="i2" size={18} />, <ShieldCheck key="i3" size={18} />];

  return (
    <PolicyPageLayout
      activeSlug="returns"
      eyebrow={policy.eyebrow || 'All Sales Final'}
      title={policy.title}
      subtitle={
        policy.subtitle ||
        'All orders placed on Bhadohi Looms are final sale and non-returnable. Please verify dimensions and details carefully before checkout.'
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
                heading: policy.sectionHeading || 'Before You Place an Order',
                items: policy.sectionItems,
              },
            ]
          : undefined
      }
      primaryCta={{ label: 'Contact Support', href: '/pages/contact' }}
      secondaryCta={{ label: 'Room Size Guide', href: '/pages/size-guide' }}
    />
  );
}
