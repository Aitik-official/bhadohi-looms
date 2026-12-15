import { NextRequest, NextResponse } from 'next/server';
import { ensureSeeded } from '@/lib/seedData';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  try {
    const force = req.nextUrl.searchParams.get('force') === 'true';
    if (force && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Force seeding is disabled in production' }, { status: 403 });
    }
    const result = await ensureSeeded(force);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Seed failed' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Force seeding is disabled in production' }, { status: 403 });
  }
  try {
    const result = await ensureSeeded(true);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Seed failed' },
      { status: 500 }
    );
  }
}
