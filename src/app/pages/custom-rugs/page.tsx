import type { Metadata } from 'next';
import { DEFAULT_FOOTER } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { SiteMediaModel } from '@/models/SiteMedia';
import { CustomRugsClient } from '@/components/CustomRugsClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Custom Rugs & Bespoke Loom Atelier | Bhadohi Looms',
  description:
    'Design a bespoke hand-knotted or hand-tufted rug tailored to your exact dimensions, palette, and fiber with zero extra customization fees.',
};

export default async function CustomRugsPage() {
  let supportEmail = DEFAULT_FOOTER.email;
  let supportPhone = DEFAULT_FOOTER.phone;

  try {
    await connectDB();
    const media = await SiteMediaModel.findOne({ key: 'default' }).lean<{
      footer?: { email?: string; phone?: string };
    } | null>();
    if (media?.footer?.email) supportEmail = media.footer.email;
    if (media?.footer?.phone) supportPhone = media.footer.phone;
  } catch {
    // fallback to defaults
  }

  return <CustomRugsClient supportEmail={supportEmail} supportPhone={supportPhone} />;
}
