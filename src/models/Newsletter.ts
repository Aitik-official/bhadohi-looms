import { Schema, models, model } from 'mongoose';

const NewsletterSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

export const NewsletterModel = models.Newsletter || model('Newsletter', NewsletterSchema);
