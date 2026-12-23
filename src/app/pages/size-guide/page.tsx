import type { Metadata } from 'next';
import { SizeGuideClient } from '@/components/SizeGuideClient';

export const metadata: Metadata = {
  title: 'Carpet Size Guide & Interactive Room Recommender | Bhadohi Looms',
  description:
    'Interactive carpet size calculator with live scaled floor plans, living room, bedroom, dining and hallway placement rules, plus standard ft and cm carpet dimensions.',
};

export default function SizeGuidePage() {
  return <SizeGuideClient />;
}
