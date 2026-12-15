import mongoose, { Schema, models, model } from 'mongoose';

const CategorySchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    image: { type: String, required: true },
    navbarAlias: { type: String, default: '' },
    description: { type: String, default: '' },
    showInNavbar: { type: Boolean, default: true },
    showOnHome: { type: Boolean, default: true },
    homeOrder: { type: Number, default: 0 },
    parentSlug: { type: String, default: '' },
  },
  { timestamps: true }
);

export const CategoryModel = models.Category || model('Category', CategorySchema);
