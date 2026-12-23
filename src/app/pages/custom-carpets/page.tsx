import type { Metadata } from 'next';
import { DEFAULT_FOOTER } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { SiteMediaModel } from '@/models/SiteMedia';
import { CustomCarpetsClient } from '@/components/CustomCarpetsClient';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Custom Carpets & Bespoke Loom Atelier | Bhadohi Looms',
  description:
    'Design a bespoke hand-knotted or hand-tufted carpet tailored to your exact dimensions, palette, and fiber with zero extra customization fees.',
};

export default async function CustomCarpetsPage() {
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

  return <CustomCarpetsClient supportEmail={supportEmail} supportPhone={supportPhone} />;
}
