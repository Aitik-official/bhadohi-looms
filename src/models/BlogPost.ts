import { Schema, models, model } from 'mongoose';

const BlogPostSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    date: { type: String, required: true },
    comments: { type: Number, default: 0 },
    tag: { type: String, default: 'NEWS' },
    author: { type: String, default: 'Bhadohi Looms Atelier' },
    readTime: { type: String, default: '4 min read' },
    keyTakeaways: [{ type: String }],
    excerpt: { type: String, required: true },
    image: { type: String, required: true },
    content: [{ type: String }],
  },
  { timestamps: true }
);

export const BlogPostModel = models.BlogPost || model('BlogPost', BlogPostSchema);
