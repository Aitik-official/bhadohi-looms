import { Schema, models, model } from 'mongoose';

const ReviewSchema = new Schema(
  {
    productId: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    headline: { type: String, default: '', trim: true },
    comment: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['approved', 'pending', 'hidden'],
      default: 'approved',
    },
    adminReply: { type: String, default: '', trim: true },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const ReviewModel = models.Review || model('Review', ReviewSchema);
