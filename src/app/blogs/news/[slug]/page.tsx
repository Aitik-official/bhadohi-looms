import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, CheckCircle2, Clock, User } from 'lucide-react';
import { ASSETS, BLOG_POSTS, BlogPost } from '@/data/catalog';
import { connectDB } from '@/lib/mongodb';
import { BlogPostModel } from '@/models/BlogPost';

export const revalidate = 60;

async function loadPosts(): Promise<BlogPost[]> {
  try {
    await connectDB();
    const dbPosts = await BlogPostModel.find().sort({ createdAt: -1 }).lean();
    if (dbPosts.length > 0) {
      return JSON.parse(JSON.stringify(dbPosts));
    }
  } catch {
    // static fallback
  }
  return BLOG_POSTS;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const posts = await loadPosts();
  const post = posts.find((b) => b.slug === slug) || BLOG_POSTS[0];
  return {
    title: `${post.title} | Bhadohi Looms Journal`,
    description: post.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await loadPosts();
  const rawPost = posts.find((b) => b.slug === slug);
  if (!rawPost) {
    notFound();
  }

  const defaultMatch = BLOG_POSTS.find((b) => b.slug === rawPost.slug);
  const post: BlogPost = {
    ...rawPost,
    author: rawPost.author?.trim() || defaultMatch?.author || 'Bhadohi Looms Atelier',
    readTime: rawPost.readTime?.trim() || defaultMatch?.readTime || '4 min read',
    keyTakeaways:
      rawPost.keyTakeaways && rawPost.keyTakeaways.length > 0
        ? rawPost.keyTakeaways
        : defaultMatch?.keyTakeaways || [],
  };

  const relatedPosts = posts.filter((b) => b.slug !== post.slug).slice(0, 3);

  return (
    <div className="pb-12">
      {/* Compact Header Strip */}
      <div className="bg-geometric-pattern py-3.5 md:py-4 text-center">
        <div className="max-w-site mx-auto px-6">
          <p className="text-[11px] font-bold uppercase tracking-[1.6px] text-accent mb-0.5">
            {post.tag} &bull; Bhadohi Looms Journal
          </p>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-brandText">
            {post.title}
          </h1>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-4 sm:px-6 py-6 md:py-9 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-6 lg:gap-8 items-start">
        {/* Main Editorial Article */}
        <article className="bg-white border border-cardBorder p-4 sm:p-7 md:p-8 flex flex-col gap-5 min-w-0">
          {/* Meta Strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-brandMuted border-b border-cardBorder pb-3.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-brandText">
              <User size={13} className="text-accent" /> {post.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={13} className="text-accent" /> {post.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} className="text-accent" /> {post.readTime}
            </span>
          </div>

          {/* Lead Excerpt */}
          <p className="text-base sm:text-lg font-medium text-brandText leading-relaxed">
            {post.excerpt}
          </p>

          {/* Cover Image */}
          <div className="overflow-hidden border border-cardBorder bg-pageBg">
            <img
              src={post.image || ASSETS.fallbackCarpet}
              alt={post.title}
              className="w-full aspect-[16/9] max-h-[380px] object-cover"
            />
          </div>

          {/* Key Takeaways Callout */}
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <div className="bg-cardBg border-l-4 border-accent p-5 flex flex-col gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-brandText">Key Highlights</h2>
              <ul className="flex flex-col gap-2">
                {post.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-brandMuted leading-relaxed"
                  >
                    <CheckCircle2 size={15} className="text-accent shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Rich Structured Content (lines starting with ## render section headings) */}
          <div className="flex flex-col gap-4 pt-1">
            {post.content.map((block, idx) => {
              const trimmed = block.trim();
              if (trimmed.startsWith('## ')) {
                return (
                  <h2
                    key={idx}
                    className="text-xl sm:text-2xl font-bold text-brandText pt-2 border-b border-cardBorder/70 pb-1.5"
                  >
                    {trimmed.replace(/^##\s+/, '')}
                  </h2>
                );
              }
              return (
                <p
                  key={idx}
                  className="text-sm sm:text-[15px] text-brandMuted leading-[1.75]"
                >
                  {trimmed}
                </p>
              );
            })}
          </div>

          <div className="border-t border-cardBorder pt-5 mt-2 flex items-center justify-between flex-wrap gap-3">
            <Link
              href="/blogs/news"
              className="btn-outline py-2 px-5 text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <ArrowLeft size={14} /> Back to All Articles
            </Link>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/pages/size-guide" className="btn-outline py-2 px-4 text-xs sm:text-sm">
                Size Guide
              </Link>
              <Link href="/collections/all" className="btn-primary py-2 px-5 text-xs sm:text-sm">
                Browse Carpets
              </Link>
            </div>
          </div>
        </article>

        {/* Right Sticky Journal Sidebar */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-28">
          <div className="bg-white border border-cardBorder p-5 flex flex-col gap-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent border-b border-cardBorder pb-2">
              More From Our Journal
            </h3>
            <div className="flex flex-col divide-y divide-[#f0ece6]">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blogs/news/${rel.slug}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-start gap-3 group"
                >
                  <img
                    src={rel.image || ASSETS.fallbackCarpet}
                    alt={rel.title}
                    className="w-16 h-14 object-cover border border-cardBorder shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent block">
                      {rel.tag}
                    </span>
                    <strong className="text-xs sm:text-[13px] font-bold text-brandText group-hover:text-accent line-clamp-2 leading-snug">
                      {rel.title}
                    </strong>
                    <span className="text-[11px] text-brandMuted block mt-0.5">{rel.date}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-geometric-pattern border border-cardBorder p-5 flex flex-col gap-3">
            <h3 className="text-base font-bold text-brandText">
              Looking for a Bespoke Carpet Size?
            </h3>
            <p className="text-xs text-brandMuted leading-relaxed">
              Our Bhadohi master weavers craft custom wool, Persian, and silk dimensions tailored to
              your floor plan.
            </p>
            <Link href="/pages/contact" className="btn-primary py-2 px-4 text-xs self-start">
              Consult a Specialist
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
