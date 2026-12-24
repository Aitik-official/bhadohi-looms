import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { QuickViewModal } from '@/components/QuickViewModal';
import { ScrollToTop } from '@/components/ScrollToTop';
import { connectDB } from '@/lib/mongodb';
import { SiteMediaModel } from '@/models/SiteMedia';
import { DEFAULT_SITE_MEDIA, SiteMediaData } from '@/data/catalog';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const siteUrlRaw = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(siteUrlRaw);
  } catch {
    metadataBase = undefined;
  }
  const defaultTitle = DEFAULT_SITE_MEDIA.branding?.seoTitle || 'Bhadohi Looms — Elegance Underfoot, Always';
  const defaultDesc =
    DEFAULT_SITE_MEDIA.branding?.seoDescription ||
    'Discover our curated collection of hand-knotted wool, vintage Persian, and modern luxury carpets.';
  const defaultFavicon =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' fill='%230B0B0B'/%3E%3Cpath d='M18 6L30 18L18 30L6 18L18 6Z' stroke='%236D5140' stroke-width='2.5' fill='none'/%3E%3Ccircle cx='18' cy='18' r='3.5' fill='%23E8E4DF'/%3E%3C/svg%3E";
  const defaultOgImage = DEFAULT_SITE_MEDIA.hero.image;
  try {
    await connectDB();
    const doc = await SiteMediaModel.findOne({ key: 'default' })
      .select('branding hero')
      .lean<Pick<SiteMediaData, 'branding' | 'hero'> | null>();
    const branding = doc?.branding;
    const title = branding?.seoTitle?.trim() || defaultTitle;
    const description = branding?.seoDescription?.trim() || defaultDesc;
    const ogImage = doc?.hero?.image?.trim() || defaultOgImage;
    return {
      metadataBase,
      title,
      description,
      icons: { icon: branding?.faviconUrl?.trim() || defaultFavicon },
      openGraph: {
        type: 'website',
        siteName: branding?.brandName?.trim() || 'Bhadohi Looms',
        title,
        description,
        url: metadataBase?.toString(),
        images: ogImage ? [{ url: ogImage, alt: title }] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: ogImage ? [ogImage] : undefined,
      },
    };
  } catch {
    return {
      metadataBase,
      title: defaultTitle,
      description: defaultDesc,
      icons: { icon: defaultFavicon },
      openGraph: {
        type: 'website',
        siteName: 'Bhadohi Looms',
        title: defaultTitle,
        description: defaultDesc,
        url: metadataBase?.toString(),
        images: defaultOgImage ? [{ url: defaultOgImage, alt: defaultTitle }] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title: defaultTitle,
        description: defaultDesc,
        images: defaultOgImage ? [defaultOgImage] : undefined,
      },
    };
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.className}>
      <body className="font-sans bg-pageBg text-brandText">
        <StoreProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <QuickViewModal />
          <ScrollToTop />
        </StoreProvider>
      </body>
    </html>
  );
}
