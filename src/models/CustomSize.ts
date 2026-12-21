import { Schema, models, model } from 'mongoose';

const CustomSizeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    productId: { type: String, required: true },
    productTitle: { type: String, required: true },
    widthFt: { type: Number, required: true },
    lengthFt: { type: Number, required: true },
    estimatedPrice: { type: Number, required: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    customerPhone: { type: String, trim: true, default: '' },
    notes: { type: String, default: '' },
    finalPrice: { type: Number },
    leadTime: { type: String, default: '' },
    cadUrl: { type: String, default: '' },
    adminNote: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'quoted', 'accepted', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

CustomSizeSchema.index({ customerEmail: 1, createdAt: -1 });
CustomSizeSchema.index({ userId: 1, createdAt: -1 });

export const CustomSizeModel = models.CustomSize || model('CustomSize', CustomSizeSchema);
