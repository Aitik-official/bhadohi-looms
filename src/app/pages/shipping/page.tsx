import { PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { getPolicyContext } from '@/lib/getPolicy';
import { PolicyPageLayout } from '@/components/PolicyPageLayout';

export const dynamic = 'force-dynamic';

export default async function ShippingPage() {
  const { policy, allPolicies, supportPhone, supportEmail } = await getPolicyContext('shipping');
  const paragraphs = policy.content.split('\n\n').filter(Boolean);
  const icons = [<PackageCheck key="i1" size={18} />, <Truck key="i2" size={18} />, <ShieldCheck key="i3" size={18} />];

  return (
    <PolicyPageLayout
      activeSlug="shipping"
      eyebrow={policy.eyebrow || 'Dispatch & Insured Delivery'}
      title={policy.title}
      subtitle={
        policy.subtitle ||
        'Free insured delivery across India on ready-to-ship carpets, packaged in protective moisture-proof wrapping.'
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
                heading: policy.sectionHeading || 'Delivery Schedule & Packaging Standards',
                items: policy.sectionItems,
              },
            ]
          : undefined
      }
      primaryCta={{ label: 'Explore Carpets', href: '/collections/all' }}
      secondaryCta={{ label: 'Track an Order', href: '/track-order' }}
    />
  );
}
