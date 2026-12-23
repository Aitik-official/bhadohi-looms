import type { Metadata } from 'next';
import { BLOG_POSTS, BlogPost } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { BlogPostModel } from '@/models/BlogPost';
import { BlogListClient } from '@/components/BlogListClient';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Journal, Carpet Care & Interior Styling Guides | Bhadohi Looms',
  description:
    'Read expert guides from Bhadohi Looms on hand-knotted craft, carpet sizing rules, and natural wool & silk maintenance.',
};

export default async function BlogListPage() {
  let posts: BlogPost[] = BLOG_POSTS;
  try {
    await connectDB();
    const dbPosts = await BlogPostModel.find().sort({ createdAt: -1 }).lean();
    if (dbPosts.length > 0) posts = JSON.parse(JSON.stringify(dbPosts));
  } catch {
    // fallback
  }

  return <BlogListClient posts={posts} />;
}
