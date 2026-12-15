import Link from 'next/link';
import { Calendar, Clock } from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { BlogPostModel } from '@/models/BlogPost';

export const dynamic = 'force-dynamic';

export default async function BlogListPage() {
  let posts: BlogPost[] = BLOG_POSTS;
  try {
    await connectDB();
    const dbPosts = await BlogPostModel.find().lean();
    if (dbPosts.length > 0) posts = JSON.parse(JSON.stringify(dbPosts));
  } catch {
    // fallback
  }

  return (
    <div className="pb-12">
      <div className="bg-geometric-pattern py-4 md:py-5 text-center">
        <div className="max-w-site mx-auto px-6">
          <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-0.5">
            Bhadohi Looms Journal
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-brandText">
            Our Articles &amp; Carpet Guides
          </h1>
        </div>
      </div>
      <div className="fringe-divider" />
      <div className="max-w-site mx-auto px-6 pt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {posts.map((post) => (
            <article
              key={post.id}
              className="bg-white border border-cardBorder flex flex-col transition-shadow hover:shadow-md"
            >
              <Link
                href={`/blogs/news/${post.slug}`}
                className="relative aspect-[4/3] overflow-hidden block"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <span className="absolute top-3 left-3 bg-headerBg text-white text-[10px] font-bold px-2 py-0.5">
                  {post.tag}
                </span>
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <div className="flex flex-wrap gap-3 text-[11px] text-brandMuted mb-2">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} /> {post.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> {post.readTime || '4 min read'}
                  </span>
                </div>
                <h3 className="text-[15px] font-bold mb-2 leading-snug">
                  <Link href={`/blogs/news/${post.slug}`} className="hover:text-accent">
                    {post.title}
                  </Link>
                </h3>
                <p className="text-[13px] text-brandMuted mb-4 flex-1 line-clamp-3">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blogs/news/${post.slug}`}
                  className="self-start border border-accent text-accent px-4 py-1.5 text-xs font-semibold hover:bg-accent hover:text-white transition-colors"
                >
                  Read guide
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
