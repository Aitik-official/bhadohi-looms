import { Schema, models, model } from 'mongoose';

const SizeVariantSchema = new Schema(
  {
    label: { type: String, required: true },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    vendor: { type: String, required: true },
    category: { type: String, required: true },
    categorySlug: { type: String, required: true },
    categorySlugs: [{ type: String }],
    tags: [{ type: String }],
    size: { type: String, required: true },
    sizes: [SizeVariantSchema],
    material: { type: String, default: 'Wool' },
    weave: { type: String, default: 'Hand-Knotted' },
    room: { type: String, default: 'Living Room' },
    psft: { type: String },
    texture: { type: String },
    pileThickness: { type: String },
    careInstructions: { type: String },
    shippingDetails: { type: String },
    additionalInfo: { type: String },
    highlights: [{ type: String }],
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    discountPercent: { type: Number },
    inStock: { type: Boolean, default: true },
    stockQty: { type: Number, default: 25, min: 0 },
    lowStockThreshold: { type: Number, default: 3, min: 0 },
    colors: [{ type: String }],
    rating: { type: Number, default: 5 },
    reviewCount: { type: Number, default: 0 },
    soldLast24h: { type: Number, default: 0 },
    viewingNow: { type: Number, default: 5 },
    image: { type: String, required: true },
    flatLayImage: { type: String },
    macroImage: { type: String },
    gallery: [{ type: String }],
    description: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProductSchema.index({ categorySlug: 1 });
ProductSchema.index({ categorySlugs: 1 });
ProductSchema.index({ isFeatured: 1, createdAt: -1 });
ProductSchema.index({ isTrending: 1, createdAt: -1 });
ProductSchema.index({ createdAt: -1 });

export const ProductModel = models.Product || model('Product', ProductSchema);
