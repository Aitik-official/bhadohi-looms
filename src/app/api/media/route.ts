import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';
import { DEFAULT_FOOTER, DEFAULT_SITE_MEDIA, SiteMediaData } from '@/data/catalog';
import { SiteMediaModel } from '@/models/SiteMedia';

export async function GET() {
  try {
    await connectDB();
    const doc = await SiteMediaModel.findOne({ key: 'default' }).lean<SiteMediaData | null>();
    if (!doc) {
      return NextResponse.json({ media: DEFAULT_SITE_MEDIA });
    }
    const fallbackSlides = [
      { id: 'hero-1', ...(doc.hero || DEFAULT_SITE_MEDIA.hero) },
      ...(DEFAULT_SITE_MEDIA.heroSlides?.slice(1) || []),
    ];
    return NextResponse.json({
      media: {
        announcementText: doc.announcementText || DEFAULT_SITE_MEDIA.announcementText,
        categorySectionTitle:
          doc.categorySectionTitle || DEFAULT_SITE_MEDIA.categorySectionTitle,
        categorySectionHighlight:
          doc.categorySectionHighlight || DEFAULT_SITE_MEDIA.categorySectionHighlight,
        hero: doc.hero || DEFAULT_SITE_MEDIA.hero,
        heroSlides:
          doc.heroSlides && doc.heroSlides.length > 0 ? doc.heroSlides : fallbackSlides,
        featuredSection: doc.featuredSection?.title
          ? doc.featuredSection
          : DEFAULT_SITE_MEDIA.featuredSection,
        trendingSection: doc.trendingSection?.title
          ? doc.trendingSection
          : DEFAULT_SITE_MEDIA.trendingSection,
        testimonialsSection: doc.testimonialsSection?.title
          ? {
              ...doc.testimonialsSection,
              items:
                doc.testimonialsSection.items && doc.testimonialsSection.items.length > 0
                  ? doc.testimonialsSection.items
                  : DEFAULT_SITE_MEDIA.testimonialsSection!.items,
            }
          : DEFAULT_SITE_MEDIA.testimonialsSection,
        blogsSection: doc.blogsSection?.title
          ? doc.blogsSection
          : DEFAULT_SITE_MEDIA.blogsSection,
        offer: {
          ...DEFAULT_SITE_MEDIA.offer,
          ...(doc.offer || {}),
        },
        promoBanners:
          doc.promoBanners && doc.promoBanners.length > 0
            ? doc.promoBanners
            : DEFAULT_SITE_MEDIA.promoBanners,
        branding: { ...DEFAULT_SITE_MEDIA.branding, ...(doc.branding || {}) },
        heroCtas: { ...DEFAULT_SITE_MEDIA.heroCtas, ...(doc.heroCtas || {}) },
        whyChooseUsSection: {
          ...DEFAULT_SITE_MEDIA.whyChooseUsSection,
          ...(doc.whyChooseUsSection || {}),
          items:
            doc.whyChooseUsSection?.items && doc.whyChooseUsSection.items.length > 0
              ? doc.whyChooseUsSection.items
              : DEFAULT_SITE_MEDIA.whyChooseUsSection!.items,
        },
        marqueeItems:
          Array.isArray(doc.marqueeItems) && doc.marqueeItems.length > 0
            ? doc.marqueeItems
            : DEFAULT_SITE_MEDIA.marqueeItems,
        quickLinks:
          Array.isArray(doc.quickLinks) && doc.quickLinks.length > 0
            ? doc.quickLinks
            : DEFAULT_SITE_MEDIA.quickLinks,
        aboutPage: { ...DEFAULT_SITE_MEDIA.aboutPage, ...(doc.aboutPage || {}) },
        customRugsConfig: {
          ...DEFAULT_SITE_MEDIA.customRugsConfig,
          ...(doc.customRugsConfig || {}),
          fibers:
            doc.customRugsConfig?.fibers && doc.customRugsConfig.fibers.length > 0
              ? doc.customRugsConfig.fibers
              : DEFAULT_SITE_MEDIA.customRugsConfig!.fibers,
          weaves:
            doc.customRugsConfig?.weaves && doc.customRugsConfig.weaves.length > 0
              ? doc.customRugsConfig.weaves
              : DEFAULT_SITE_MEDIA.customRugsConfig!.weaves,
        },
        contactConfig: {
          ...DEFAULT_SITE_MEDIA.contactConfig,
          ...(doc.contactConfig || {}),
          topics:
            doc.contactConfig?.topics && doc.contactConfig.topics.length > 0
              ? doc.contactConfig.topics
              : DEFAULT_SITE_MEDIA.contactConfig!.topics,
        },
        sizeGuideConfig: { ...DEFAULT_SITE_MEDIA.sizeGuideConfig, ...(doc.sizeGuideConfig || {}) },
        footer: doc.footer ? { ...DEFAULT_FOOTER, ...doc.footer } : DEFAULT_FOOTER,
      },
    });
  } catch {
    return NextResponse.json({ media: DEFAULT_SITE_MEDIA });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }

  try {
    await connectDB();
    const body = await req.json();

    if (body?.action === 'reset') {
      const resetDoc = await SiteMediaModel.findOneAndUpdate(
        { key: 'default' },
        { ...DEFAULT_SITE_MEDIA },
        { new: true, upsert: true }
      ).lean<SiteMediaData | null>();
      revalidatePath('/', 'layout');
      return NextResponse.json({ media: resetDoc || DEFAULT_SITE_MEDIA });
    }

    const updates: Partial<SiteMediaData> = {};
    if (typeof body?.announcementText === 'string' && body.announcementText.trim()) {
      updates.announcementText = body.announcementText.trim();
    }
    if (typeof body?.categorySectionTitle === 'string' && body.categorySectionTitle.trim()) {
      updates.categorySectionTitle = body.categorySectionTitle.trim();
    }
    if (
      typeof body?.categorySectionHighlight === 'string' &&
      body.categorySectionHighlight.trim()
    ) {
      updates.categorySectionHighlight = body.categorySectionHighlight.trim();
    }
    if (Array.isArray(body?.heroSlides) && body.heroSlides.length > 0) {
      const normalizedSlides = body.heroSlides.map(
        (s: Record<string, unknown>, idx: number) => ({
          id: String(s.id || `hero-${idx + 1}`),
          eyebrow: String(s.eyebrow || DEFAULT_SITE_MEDIA.hero.eyebrow).trim(),
          headline: String(s.headline || DEFAULT_SITE_MEDIA.hero.headline).trim(),
          image: String(s.image || DEFAULT_SITE_MEDIA.hero.image).trim(),
        })
      );
      updates.heroSlides = normalizedSlides;
      updates.hero = {
        eyebrow: normalizedSlides[0].eyebrow,
        headline: normalizedSlides[0].headline,
        image: normalizedSlides[0].image,
      };
    } else if (body?.hero && typeof body.hero === 'object') {
      updates.hero = {
        eyebrow: String(body.hero.eyebrow || DEFAULT_SITE_MEDIA.hero.eyebrow).trim(),
        headline: String(body.hero.headline || DEFAULT_SITE_MEDIA.hero.headline).trim(),
        image: String(body.hero.image || DEFAULT_SITE_MEDIA.hero.image).trim(),
      };
    }
    if (body?.featuredSection && typeof body.featuredSection === 'object') {
      const def = DEFAULT_SITE_MEDIA.featuredSection!;
      const rawTabs = Array.isArray(body.featuredSection.tabSlugs)
        ? body.featuredSection.tabSlugs.map((t: unknown) => String(t).trim()).filter(Boolean)
        : def.tabSlugs;
      updates.featuredSection = {
        eyebrow: String(body.featuredSection.eyebrow || def.eyebrow).trim(),
        title: String(body.featuredSection.title || def.title).trim(),
        subtitle: String(body.featuredSection.subtitle || def.subtitle).trim(),
        ctaLabel: String(body.featuredSection.ctaLabel || def.ctaLabel).trim(),
        ctaLink: String(body.featuredSection.ctaLink || def.ctaLink).trim(),
        tabSlugs: rawTabs && rawTabs.length > 0 ? rawTabs : def.tabSlugs,
      };
    }
    if (body?.trendingSection && typeof body.trendingSection === 'object') {
      const def = DEFAULT_SITE_MEDIA.trendingSection!;
      updates.trendingSection = {
        eyebrow: String(body.trendingSection.eyebrow || def.eyebrow).trim(),
        title: String(body.trendingSection.title || def.title).trim(),
        subtitle: String(body.trendingSection.subtitle || def.subtitle).trim(),
        ctaLabel: String(body.trendingSection.ctaLabel || def.ctaLabel).trim(),
        ctaLink: String(body.trendingSection.ctaLink || def.ctaLink).trim(),
      };
    }
    if (body?.testimonialsSection && typeof body.testimonialsSection === 'object') {
      const def = DEFAULT_SITE_MEDIA.testimonialsSection!;
      const rawItems = Array.isArray(body.testimonialsSection.items)
        ? body.testimonialsSection.items.map((item: Record<string, unknown>, idx: number) => ({
            id: String(item.id || `t-${idx + 1}`),
            name: String(item.name || 'Customer').trim(),
            role: String(item.role || 'Customer').trim(),
            rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
            quote: String(item.quote || '').trim(),
            avatar: String(item.avatar || def.items[0].avatar).trim(),
          }))
        : def.items;
      updates.testimonialsSection = {
        eyebrow: String(body.testimonialsSection.eyebrow || def.eyebrow).trim(),
        title: String(body.testimonialsSection.title || def.title).trim(),
        subtitle: String(body.testimonialsSection.subtitle || def.subtitle).trim(),
        items: rawItems.length > 0 ? rawItems : def.items,
      };
    }
    if (body?.blogsSection && typeof body.blogsSection === 'object') {
      const def = DEFAULT_SITE_MEDIA.blogsSection!;
      const parsedCount = Number(body.blogsSection.maxCount);
      updates.blogsSection = {
        eyebrow: String(body.blogsSection.eyebrow || def.eyebrow).trim(),
        title: String(body.blogsSection.title || def.title).trim(),
        subtitle: String(body.blogsSection.subtitle || def.subtitle).trim(),
        maxCount: Number.isFinite(parsedCount) && parsedCount > 0 ? Math.min(12, parsedCount) : def.maxCount,
      };
    }
    if (body?.offer && typeof body.offer === 'object') {
      updates.offer = {
        eyebrow: String(body.offer.eyebrow || DEFAULT_SITE_MEDIA.offer.eyebrow).trim(),
        title: String(body.offer.title || DEFAULT_SITE_MEDIA.offer.title).trim(),
        subtitle: String(body.offer.subtitle || DEFAULT_SITE_MEDIA.offer.subtitle).trim(),
        image: String(body.offer.image || DEFAULT_SITE_MEDIA.offer.image).trim(),
        offerEndAt: typeof body.offer.offerEndAt === 'string' ? body.offer.offerEndAt.trim() : '',
        ctaLabel: String(body.offer.ctaLabel || DEFAULT_SITE_MEDIA.offer.ctaLabel || 'Explore Now').trim(),
        ctaLink: String(body.offer.ctaLink || DEFAULT_SITE_MEDIA.offer.ctaLink || '/collections/living-room-carpets').trim(),
      };
    }
    if (Array.isArray(body?.promoBanners) && body.promoBanners.length > 0) {
      updates.promoBanners = body.promoBanners.map((b: Record<string, unknown>, idx: number) => ({
        id: String(b.id || `promo-${idx + 1}`),
        eyebrow: String(b.eyebrow || '').trim(),
        title: String(b.title || '').trim(),
        link: String(b.link || '/collections/all').trim(),
        image: String(b.image || DEFAULT_SITE_MEDIA.hero.image).trim(),
        ctaLabel: String(b.ctaLabel || 'View Collection').trim(),
      }));
    }
    if (body?.branding && typeof body.branding === 'object') {
      updates.branding = { ...DEFAULT_SITE_MEDIA.branding, ...body.branding };
    }
    if (body?.heroCtas && typeof body.heroCtas === 'object') {
      updates.heroCtas = { ...DEFAULT_SITE_MEDIA.heroCtas, ...body.heroCtas };
    }
    if (body?.whyChooseUsSection && typeof body.whyChooseUsSection === 'object') {
      updates.whyChooseUsSection = { ...DEFAULT_SITE_MEDIA.whyChooseUsSection, ...body.whyChooseUsSection };
    }
    if (Array.isArray(body?.marqueeItems)) {
      updates.marqueeItems = body.marqueeItems.map((s: unknown) => String(s).trim()).filter(Boolean);
    }
    if (Array.isArray(body?.quickLinks)) {
      updates.quickLinks = body.quickLinks
        .filter((q: unknown) => q && typeof q === 'object')
        .map((q: Record<string, unknown>) => ({
          label: String(q.label || '').trim(),
          href: String(q.href || '/collections/all').trim(),
        }))
        .filter((q: { label: string }) => q.label);
    }
    if (body?.aboutPage && typeof body.aboutPage === 'object') {
      updates.aboutPage = { ...DEFAULT_SITE_MEDIA.aboutPage, ...body.aboutPage };
    }
    if (body?.customRugsConfig && typeof body.customRugsConfig === 'object') {
      updates.customRugsConfig = { ...DEFAULT_SITE_MEDIA.customRugsConfig, ...body.customRugsConfig };
    }
    if (body?.contactConfig && typeof body.contactConfig === 'object') {
      updates.contactConfig = { ...DEFAULT_SITE_MEDIA.contactConfig, ...body.contactConfig };
    }
    if (body?.sizeGuideConfig && typeof body.sizeGuideConfig === 'object') {
      updates.sizeGuideConfig = { ...DEFAULT_SITE_MEDIA.sizeGuideConfig, ...body.sizeGuideConfig };
    }
    if (body?.footer && typeof body.footer === 'object') {
      updates.footer = {
        description: String(body.footer.description || DEFAULT_FOOTER.description).trim(),
        phone: String(body.footer.phone || DEFAULT_FOOTER.phone).trim(),
        email: String(body.footer.email || DEFAULT_FOOTER.email).trim(),
        address: String(body.footer.address ?? DEFAULT_FOOTER.address).trim(),
        copyright: String(body.footer.copyright || DEFAULT_FOOTER.copyright).trim(),
        linkedin: String(body.footer.linkedin || DEFAULT_FOOTER.linkedin).trim(),
        instagram: String(body.footer.instagram || DEFAULT_FOOTER.instagram).trim(),
        facebook: String(body.footer.facebook || DEFAULT_FOOTER.facebook).trim(),
        twitter: String(body.footer.twitter || DEFAULT_FOOTER.twitter).trim(),
      };
    }

    const updated = await SiteMediaModel.findOneAndUpdate({ key: 'default' }, updates, {
      new: true,
      upsert: true,
    }).lean<SiteMediaData | null>();

    revalidatePath('/', 'layout');
    return NextResponse.json({ media: updated || DEFAULT_SITE_MEDIA });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update site media' },
      { status: 500 }
    );
  }
}
