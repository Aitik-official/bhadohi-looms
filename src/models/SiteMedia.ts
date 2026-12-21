import { Schema, models, model } from 'mongoose';
import { DEFAULT_FOOTER, DEFAULT_SITE_MEDIA } from '@/data/catalog';

const SiteMediaSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    announcementText: { type: String, default: DEFAULT_SITE_MEDIA.announcementText },
    categorySectionTitle: { type: String, default: DEFAULT_SITE_MEDIA.categorySectionTitle },
    categorySectionHighlight: { type: String, default: DEFAULT_SITE_MEDIA.categorySectionHighlight },
    hero: {
      eyebrow: { type: String, default: DEFAULT_SITE_MEDIA.hero.eyebrow },
      headline: { type: String, default: DEFAULT_SITE_MEDIA.hero.headline },
      image: { type: String, default: DEFAULT_SITE_MEDIA.hero.image },
    },
    heroSlides: {
      type: [
        new Schema(
          {
            id: { type: String, required: true },
            eyebrow: { type: String, required: true },
            headline: { type: String, required: true },
            image: { type: String, required: true },
          },
          { _id: false }
        ),
      ],
      default: DEFAULT_SITE_MEDIA.heroSlides,
    },
    featuredSection: {
      eyebrow: { type: String, default: DEFAULT_SITE_MEDIA.featuredSection?.eyebrow },
      title: { type: String, default: DEFAULT_SITE_MEDIA.featuredSection?.title },
      subtitle: { type: String, default: DEFAULT_SITE_MEDIA.featuredSection?.subtitle },
      ctaLabel: { type: String, default: DEFAULT_SITE_MEDIA.featuredSection?.ctaLabel },
      ctaLink: { type: String, default: DEFAULT_SITE_MEDIA.featuredSection?.ctaLink },
      tabSlugs: { type: [String], default: DEFAULT_SITE_MEDIA.featuredSection?.tabSlugs },
    },
    trendingSection: {
      eyebrow: { type: String, default: DEFAULT_SITE_MEDIA.trendingSection?.eyebrow },
      title: { type: String, default: DEFAULT_SITE_MEDIA.trendingSection?.title },
      subtitle: { type: String, default: DEFAULT_SITE_MEDIA.trendingSection?.subtitle },
      ctaLabel: { type: String, default: DEFAULT_SITE_MEDIA.trendingSection?.ctaLabel },
      ctaLink: { type: String, default: DEFAULT_SITE_MEDIA.trendingSection?.ctaLink },
    },
    testimonialsSection: {
      eyebrow: { type: String, default: DEFAULT_SITE_MEDIA.testimonialsSection?.eyebrow },
      title: { type: String, default: DEFAULT_SITE_MEDIA.testimonialsSection?.title },
      subtitle: { type: String, default: DEFAULT_SITE_MEDIA.testimonialsSection?.subtitle },
      items: {
        type: [
          new Schema(
            {
              id: { type: String, required: true },
              name: { type: String, required: true },
              role: { type: String, required: true },
              rating: { type: Number, default: 5 },
              quote: { type: String, required: true },
              avatar: { type: String, required: true },
            },
            { _id: false }
          ),
        ],
        default: DEFAULT_SITE_MEDIA.testimonialsSection?.items,
      },
    },
    blogsSection: {
      eyebrow: { type: String, default: DEFAULT_SITE_MEDIA.blogsSection?.eyebrow },
      title: { type: String, default: DEFAULT_SITE_MEDIA.blogsSection?.title },
      subtitle: { type: String, default: DEFAULT_SITE_MEDIA.blogsSection?.subtitle },
      maxCount: { type: Number, default: DEFAULT_SITE_MEDIA.blogsSection?.maxCount ?? 4 },
    },
    offer: {
      eyebrow: { type: String, default: DEFAULT_SITE_MEDIA.offer.eyebrow },
      title: { type: String, default: DEFAULT_SITE_MEDIA.offer.title },
      subtitle: { type: String, default: DEFAULT_SITE_MEDIA.offer.subtitle },
      image: { type: String, default: DEFAULT_SITE_MEDIA.offer.image },
      offerEndAt: { type: String, default: DEFAULT_SITE_MEDIA.offer.offerEndAt },
      ctaLabel: { type: String, default: DEFAULT_SITE_MEDIA.offer.ctaLabel },
      ctaLink: { type: String, default: DEFAULT_SITE_MEDIA.offer.ctaLink },
    },
    promoBanners: {
      type: [
        new Schema(
          {
            id: { type: String, required: true },
            eyebrow: { type: String, required: true },
            title: { type: String, required: true },
            link: { type: String, required: true },
            image: { type: String, required: true },
            ctaLabel: { type: String, default: 'View Collection' },
          },
          { _id: false }
        ),
      ],
      default: DEFAULT_SITE_MEDIA.promoBanners,
    },
    branding: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.branding },
    heroCtas: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.heroCtas },
    whyChooseUsSection: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.whyChooseUsSection },
    marqueeItems: { type: [String], default: DEFAULT_SITE_MEDIA.marqueeItems },
    quickLinks: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.quickLinks },
    aboutPage: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.aboutPage },
    customRugsConfig: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.customRugsConfig },
    contactConfig: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.contactConfig },
    sizeGuideConfig: { type: Schema.Types.Mixed, default: DEFAULT_SITE_MEDIA.sizeGuideConfig },
    footer: {
      description: { type: String, default: DEFAULT_FOOTER.description },
      phone: { type: String, default: DEFAULT_FOOTER.phone },
      email: { type: String, default: DEFAULT_FOOTER.email },
      address: { type: String, default: DEFAULT_FOOTER.address },
      copyright: { type: String, default: DEFAULT_FOOTER.copyright },
      linkedin: { type: String, default: DEFAULT_FOOTER.linkedin },
      instagram: { type: String, default: DEFAULT_FOOTER.instagram },
      facebook: { type: String, default: DEFAULT_FOOTER.facebook },
      twitter: { type: String, default: DEFAULT_FOOTER.twitter },
    },
  },
  { timestamps: true }
);

export const SiteMediaModel = models.SiteMedia || model('SiteMedia', SiteMediaSchema);
