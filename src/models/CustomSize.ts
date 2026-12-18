import { Schema, models, model } from 'mongoose';

const CustomSizeSchema = new Schema(
  {
    productId: { type: String, required: true },
    productTitle: { type: String, required: true },
    widthFt: { type: Number, required: true },
    lengthFt: { type: Number, required: true },
    estimatedPrice: { type: Number, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    notes: { type: String, default: '' },
    status: { type: String, default: 'pending' },
  },
  { timestamps: true }
);

CustomSizeSchema.index({ customerEmail: 1, createdAt: -1 });

export const CustomSizeModel = models.CustomSize || model('CustomSize', CustomSizeSchema);
