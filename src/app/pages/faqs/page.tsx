import { HelpCircle, Ruler, Truck } from 'lucide-react';
import { getPolicyContext } from '@/lib/getPolicy';
import { PolicyPageLayout } from '@/components/PolicyPageLayout';
import { FaqAccordion } from '@/components/FaqAccordion';

export const dynamic = 'force-dynamic';

export default async function FaqsPage() {
  const { policy, allPolicies, supportPhone, supportEmail } = await getPolicyContext('faqs');
  const icons = [<Truck key="i1" size={18} />, <Ruler key="i2" size={18} />, <HelpCircle key="i3" size={18} />];

  return (
    <PolicyPageLayout
      activeSlug="faqs"
      eyebrow={policy.eyebrow || 'Help Center'}
      title={policy.title}
      subtitle={
        policy.subtitle ||
        'Instant answers on insured delivery, our 30-day home trial, bespoke loom sizes, and pure wool care.'
      }
      allPolicies={allPolicies}
      supportPhone={supportPhone}
      supportEmail={supportEmail}
      highlights={(policy.highlights || []).map((h, idx) => ({
        icon: icons[idx % icons.length],
        title: h.title,
        desc: h.desc,
      }))}
      primaryCta={{ label: 'Ask a Question', href: '/pages/contact' }}
      secondaryCta={{ label: 'Room Size Guide', href: '/pages/size-guide' }}
    >
      <FaqAccordion items={policy.faqItems} />
    </PolicyPageLayout>
  );
}
