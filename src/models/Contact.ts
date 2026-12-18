import { Schema, models, model } from 'mongoose';

const ContactSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'in-review', 'resolved'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

ContactSchema.index({ email: 1, createdAt: -1 });

export const ContactModel = models.Contact || model('Contact', ContactSchema);
