import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { BlogPostModel } from '@/models/BlogPost';
import { ASSETS } from '@/data/catalog';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const blogs = await BlogPostModel.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ blogs });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const body = await req.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const excerpt = typeof body?.excerpt === 'string' ? body.excerpt.trim() : '';
    if (!title || !excerpt) {
      return NextResponse.json({ error: 'Title and excerpt are required' }, { status: 400 });
    }
    const slug =
      (typeof body?.slug === 'string' && body.slug.trim()) ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
        '-' +
        Date.now().toString().slice(-4);

    const content = Array.isArray(body?.content)
      ? body.content
      : typeof body?.content === 'string'
      ? body.content
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean)
      : [excerpt];

    const keyTakeaways = Array.isArray(body?.keyTakeaways)
      ? body.keyTakeaways.map((s: unknown) => String(s).trim()).filter(Boolean)
      : typeof body?.keyTakeaways === 'string'
      ? body.keyTakeaways
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean)
      : [];

    const created = await BlogPostModel.create({
      id: `blog-${Date.now()}`,
      slug,
      title,
      date:
        (typeof body?.date === 'string' && body.date.trim()) ||
        new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      comments: 0,
      tag: (typeof body?.tag === 'string' && body.tag.trim().toUpperCase()) || 'NEWS',
      author:
        (typeof body?.author === 'string' && body.author.trim()) || 'Bhadohi Looms Atelier',
      readTime: (typeof body?.readTime === 'string' && body.readTime.trim()) || '4 min read',
      keyTakeaways,
      excerpt,
      image: (typeof body?.image === 'string' && body.image.trim()) || ASSETS.fallbackCarpet,
      content,
    });
    revalidatePath('/', 'layout');
    return NextResponse.json({ blog: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create blog post' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const body = await req.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Blog id is required' }, { status: 400 });
    }
    const updates: Record<string, unknown> = {};
    if (typeof body.title === 'string' && body.title.trim()) updates.title = body.title.trim();
    if (typeof body.tag === 'string' && body.tag.trim()) updates.tag = body.tag.trim().toUpperCase();
    if (typeof body.date === 'string' && body.date.trim()) updates.date = body.date.trim();
    if (typeof body.author === 'string') updates.author = body.author.trim();
    if (typeof body.readTime === 'string') updates.readTime = body.readTime.trim();
    if (Array.isArray(body.keyTakeaways)) {
      updates.keyTakeaways = body.keyTakeaways
        .map((s: unknown) => String(s).trim())
        .filter(Boolean);
    }
    if (typeof body.excerpt === 'string' && body.excerpt.trim()) updates.excerpt = body.excerpt.trim();
    if (typeof body.image === 'string' && body.image.trim()) updates.image = body.image.trim();
    if (Array.isArray(body.content)) updates.content = body.content;

    const updated = await BlogPostModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({ blog: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update blog post' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Blog id is required' }, { status: 400 });
    }
    const deleted = await BlogPostModel.findOneAndDelete({ id });
    if (!deleted) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete blog post' },
      { status: 500 }
    );
  }
}
