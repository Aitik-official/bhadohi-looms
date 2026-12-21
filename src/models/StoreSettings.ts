import { Schema, models, model } from 'mongoose';
import {
  DEFAULT_COMMERCE_CONFIG,
  DEFAULT_CURRENCIES,
  DEFAULT_LANGUAGES,
  DEFAULT_POLICIES,
} from '@/data/catalog';

const CurrencySchema = new Schema(
  {
    code: { type: String, required: true, uppercase: true, trim: true },
    label: { type: String, required: true, trim: true },
    symbol: { type: String, required: true, trim: true },
    rateFromUsd: { type: Number, required: true, min: 0.01 },
  },
  { _id: false }
);

const LanguageSchema = new Schema(
  {
    code: { type: String, required: true, uppercase: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const PolicySchema = new Schema(
  {
    slug: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    eyebrow: { type: String, default: '' },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    content: { type: String, default: '' },
    enabled: { type: Boolean, default: true },
    highlights: {
      type: [
        new Schema(
          {
            title: { type: String, default: '' },
            desc: { type: String, default: '' },
          },
          { _id: false }
        ),
      ],
      default: undefined,
    },
    sectionHeading: { type: String, default: '' },
    sectionItems: {
      type: [
        new Schema(
          {
            label: { type: String, default: '' },
            detail: { type: String, default: '' },
          },
          { _id: false }
        ),
      ],
      default: undefined,
    },
    faqItems: {
      type: [
        new Schema(
          {
            category: { type: String, default: 'General' },
            q: { type: String, default: '' },
            a: { type: String, default: '' },
          },
          { _id: false }
        ),
      ],
      default: undefined,
    },
  },
  { _id: false }
);

const StoreSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    currencies: { type: [CurrencySchema], default: DEFAULT_CURRENCIES },
    currenciesVersion: { type: Number, default: 2 },
    fxLastSyncedAt: { type: Date, default: null },
    fxSource: { type: String, default: '' },
    languages: { type: [LanguageSchema], default: DEFAULT_LANGUAGES },
    tags: {
      type: [String],
      default: ['Hand-Knotted', 'Best Seller', 'New Arrival', 'Limited Edition'],
    },
    policies: { type: [PolicySchema], default: DEFAULT_POLICIES },
    commerceConfig: {
      shippingFeeInr: { type: Number, default: DEFAULT_COMMERCE_CONFIG.shippingFeeInr },
      freeShippingThresholdInr: {
        type: Number,
        default: DEFAULT_COMMERCE_CONFIG.freeShippingThresholdInr,
      },
      deliveryWindowText: {
        type: String,
        default: DEFAULT_COMMERCE_CONFIG.deliveryWindowText,
      },
      codFeeInr: { type: Number, default: DEFAULT_COMMERCE_CONFIG.codFeeInr },
      codEnabled: { type: Boolean, default: DEFAULT_COMMERCE_CONFIG.codEnabled },
      upiEnabled: { type: Boolean, default: DEFAULT_COMMERCE_CONFIG.upiEnabled },
      cardEnabled: { type: Boolean, default: DEFAULT_COMMERCE_CONFIG.cardEnabled },
      rugPadPriceInr: { type: Number, default: DEFAULT_COMMERCE_CONFIG.rugPadPriceInr },
      textureSwatchPriceInr: {
        type: Number,
        default: DEFAULT_COMMERCE_CONFIG.textureSwatchPriceInr,
      },
      gstRatePercent: { type: Number, default: DEFAULT_COMMERCE_CONFIG.gstRatePercent },
      storeGstin: { type: String, default: DEFAULT_COMMERCE_CONFIG.storeGstin },
      requireReviewApproval: {
        type: Boolean,
        default: DEFAULT_COMMERCE_CONFIG.requireReviewApproval,
      },
    },
    customTranslations: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const StoreSettingsModel =
  models.StoreSettings || model('StoreSettings', StoreSettingsSchema);
