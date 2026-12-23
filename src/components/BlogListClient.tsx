'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Ruler,
  Scissors,
  Search,
} from 'lucide-react';
import { ASSETS, BlogPost } from '@/data/catalog';
import { optimizeCloudinaryUrl } from '@/lib/catalogQueries';
import { PaginationBar } from '@/components/PaginationBar';

export const BlogListClient: React.FC<{ posts: BlogPost[] }> = ({ posts }) => {
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const tags = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.tag.trim().toUpperCase()).filter(Boolean)));
    return ['ALL', ...unique];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedTag !== 'ALL' && p.tag.trim().toUpperCase() !== selectedTag) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q)
      );
    });
  }, [posts, selectedTag, search]);

  const showSpotlight = selectedTag === 'ALL' && !search.trim() && filtered.length > 0;
  const spotlightPost = showSpotlight ? filtered[0] : null;
  const gridPosts = showSpotlight ? filtered.slice(1) : filtered;
  const totalPages = Math.max(1, Math.ceil(gridPosts.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginatedGridPosts = gridPosts.slice((currentPage - 1) * perPage, currentPage * perPage);

  return (
    <div className="pb-16">
      {/* Header Banner */}
      <div className="bg-geometric-pattern py-7 md:py-10 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-accent mb-1.5">
            <BookOpen size={13} /> Bhadohi Looms Journal
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brandText">
            Stories, Care Guides &amp; Room Styling
          </h1>
          <p className="text-xs sm:text-sm text-brandMuted max-w-2xl mx-auto mt-2">
            Learn how master weavers craft heirloom carpets in Bhadohi, choose proportional dimensions
            for your rooms, and care for natural wool and mulberry silk fibers.
          </p>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Filter & Search Toolbar */}
        <div className="bg-white border border-cardBorder rounded-[4px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedTag(tag);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-[3px] border transition-colors ${
                  selectedTag === tag
                    ? 'bg-headerBg text-white border-headerBg'
                    : 'bg-pageBg text-brandText border-cardBorder hover:border-frameBorder'
                }`}
              >
                {tag === 'ALL' ? `All Articles (${posts.length})` : tag}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-brandMuted"
            />
            <input
              type="text"
              placeholder="Search carpet guides..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 border border-frameBorder text-xs sm:text-sm rounded-[3px]"
            />
          </div>
        </div>

        {/* Spotlight Featured Article */}
        {spotlightPost && (
          <article className="bg-white border border-cardBorder rounded-[4px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
            <Link
              href={`/blogs/news/${spotlightPost.slug}`}
              className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto bg-cardBg block overflow-hidden group"
            >
              <img
                src={optimizeCloudinaryUrl(spotlightPost.image || ASSETS.fallbackCarpet, 900)}
                alt={spotlightPost.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-3.5 left-3.5 max-w-[calc(100%-28px)] truncate bg-headerBg text-gold text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
                Featured Guide &bull; {spotlightPost.tag}
              </span>
            </Link>

            <div className="lg:col-span-6 p-4 sm:p-8 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-4 text-xs text-brandMuted">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={13} className="text-accent" /> {spotlightPost.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={13} className="text-accent" /> {spotlightPost.readTime || '4 min read'}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-brandText leading-snug">
                  <Link href={`/blogs/news/${spotlightPost.slug}`} className="hover:text-accent">
                    {spotlightPost.title}
                  </Link>
                </h2>

                <p className="text-sm text-brandMuted leading-relaxed">{spotlightPost.excerpt}</p>

                {spotlightPost.keyTakeaways && spotlightPost.keyTakeaways.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {spotlightPost.keyTakeaways.slice(0, 3).map((pt, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-brandText"
                      >
                        <CheckCircle2 size={14} className="text-accent shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-2">
                <Link
                  href={`/blogs/news/${spotlightPost.slug}`}
                  className="btn-primary text-xs px-5 py-2.5"
                >
                  Read Featured Guide <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Remaining / Filtered Articles Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-cardBorder rounded-[4px] p-6 sm:p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-brandText">
              No articles match your current search or topic filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTag('ALL');
                setSearch('');
              }}
              className="btn-outline text-xs px-5 py-2"
            >
              Show All Articles
            </button>
          </div>
        ) : (
          gridPosts.length > 0 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedGridPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-cardBorder rounded-[4px] overflow-hidden flex flex-col transition-shadow hover:shadow-md"
                >
                  <Link
                    href={`/blogs/news/${post.slug}`}
                    className="relative aspect-[16/10] overflow-hidden block bg-cardBg"
                  >
                    <img
                      src={optimizeCloudinaryUrl(post.image || ASSETS.fallbackCarpet, 720)}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 bg-headerBg text-white text-[10px] font-bold px-2.5 py-0.5 uppercase">
                      {post.tag}
                    </span>
                  </Link>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex flex-wrap gap-3 text-[11px] text-brandMuted mb-2">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} /> {post.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} /> {post.readTime || '4 min read'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold mb-2 leading-snug text-brandText">
                      <Link href={`/blogs/news/${post.slug}`} className="hover:text-accent">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-xs sm:text-[13px] text-brandMuted mb-4 flex-1 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <Link
                      href={`/blogs/news/${post.slug}`}
                      className="self-start border border-accent text-accent px-4 py-1.5 text-xs font-semibold hover:bg-accent hover:text-white transition-colors rounded-[2px]"
                    >
                      Read guide &rarr;
                    </Link>
                  </div>
                </article>
              ))}
              </div>
              <PaginationBar
                total={gridPosts.length}
                page={currentPage}
                pageSize={perPage}
                onPageChange={setPage}
                itemLabel="articles"
              />
            </div>
          )
        )}

        {/* Interactive Tools Callout */}
        <section className="bg-cardBg border border-cardBorder rounded-[4px] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-accent">
              Put Our Guides Into Practice
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-brandText">
              Measure Your Room or Commission a Custom Weave
            </h2>
            <p className="text-xs sm:text-sm text-brandMuted">
              Use our interactive proportion studio for instant sizing recommendations or consult our
              Bhadohi master weavers for custom dimensions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/pages/size-guide" className="btn-outline bg-white text-xs px-4 py-2.5">
              <Ruler size={13} /> Room Size Guide
            </Link>
            <Link href="/pages/custom-carpets" className="btn-primary text-xs px-5 py-2.5">
              <Scissors size={13} /> Design Custom Carpet
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
