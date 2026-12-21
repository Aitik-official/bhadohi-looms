import { Schema, models, model } from 'mongoose';

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['percent', 'flat_inr'], required: true, default: 'percent' },
    value: { type: Number, required: true, min: 0.01 },
    minSubtotalInr: { type: Number, default: 0, min: 0 },
    maxUses: { type: Number, default: null },
    usedCount: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    description: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const CouponModel = models.Coupon || model('Coupon', CouponSchema);
