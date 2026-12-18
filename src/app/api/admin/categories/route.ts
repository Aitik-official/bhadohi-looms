import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { CategoryModel } from '@/models/Category';
import { ASSETS } from '@/data/catalog';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const categories = await CategoryModel.find().sort({ homeOrder: 1, createdAt: 1 }).lean();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    await connectDB();
    const body = await req.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    if (!title) {
      return NextResponse.json({ error: 'Category title is required' }, { status: 400 });
    }
    const slug =
      (typeof body?.slug === 'string' && body.slug.trim()) ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const existing = await CategoryModel.findOne({ slug }).lean();
    if (existing) {
      return NextResponse.json({ error: 'Category slug already exists' }, { status: 409 });
    }

    const parentSlug =
      typeof body?.parentSlug === 'string' ? body.parentSlug.trim() : '';
    const count = await CategoryModel.countDocuments();
    const created = await CategoryModel.create({
      id: `cat-${Date.now()}`,
      title,
      slug,
      count: 0,
      image:
        (typeof body?.image === 'string' && body.image.trim()) || ASSETS.fallbackCarpet,
      navbarAlias: typeof body?.navbarAlias === 'string' ? body.navbarAlias.trim() : '',
      description: typeof body?.description === 'string' ? body.description.trim() : '',
      showInNavbar: body?.showInNavbar !== false,
      showOnHome:
        typeof body?.showOnHome === 'boolean' ? body.showOnHome : !parentSlug,
      homeOrder: typeof body?.homeOrder === 'number' ? body.homeOrder : count,
      parentSlug,
    });
    revalidatePath('/', 'layout');
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create category' },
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
      return NextResponse.json({ error: 'Category id is required' }, { status: 400 });
    }
    const updates: Record<string, unknown> = {};
    if (typeof body.title === 'string' && body.title.trim()) updates.title = body.title.trim();
    if (typeof body.slug === 'string' && body.slug.trim()) updates.slug = body.slug.trim();
    if (typeof body.image === 'string' && body.image.trim()) updates.image = body.image.trim();
    if (typeof body.count === 'number' && !Number.isNaN(body.count)) updates.count = body.count;
    if (typeof body.navbarAlias === 'string') updates.navbarAlias = body.navbarAlias.trim();
    if (typeof body.description === 'string') updates.description = body.description.trim();
    if (typeof body.showInNavbar === 'boolean') updates.showInNavbar = body.showInNavbar;
    if (typeof body.showOnHome === 'boolean') updates.showOnHome = body.showOnHome;
    if (typeof body.parentSlug === 'string') updates.parentSlug = body.parentSlug.trim();
    if (typeof body.homeOrder === 'number' && !Number.isNaN(body.homeOrder)) {
      updates.homeOrder = body.homeOrder;
    }

    const updated = await CategoryModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({ category: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update category' },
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
      return NextResponse.json({ error: 'Category id is required' }, { status: 400 });
    }
    const deleted = await CategoryModel.findOneAndDelete({ id });
    if (!deleted) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete category' },
      { status: 500 }
    );
  }
}
