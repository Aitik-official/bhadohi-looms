import { NextRequest, NextResponse } from 'next/server';
import { cloudinary } from '@/lib/cloudinary';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function sanitizeFolder(raw: unknown): string {
  if (typeof raw !== 'string') return 'carpet-haven';
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9/_-]/g, '');
  return cleaned || 'carpet-haven';
}

function isSafeRemoteHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith('.local')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }

  try {
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      const folder = sanitizeFolder(formData.get('folder'));

      if (!file) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      }
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return NextResponse.json({ error: 'Unsupported image file type' }, { status: 400 });
      }
      if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
        return NextResponse.json({ error: 'File size must be between 1 byte and 10 MB' }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

      const result = await cloudinary.uploader.upload(base64, {
        folder,
        resource_type: 'image',
      });

      return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
    }

    const body = await req.json();
    const imageUrl = typeof body?.imageUrl === 'string' ? body.imageUrl.trim() : '';
    const folder = sanitizeFolder(body?.folder);
    if (!imageUrl || !isSafeRemoteHttpsUrl(imageUrl)) {
      return NextResponse.json({ error: 'A valid public HTTPS imageUrl is required' }, { status: 400 });
    }
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder,
      resource_type: 'image',
    });
    return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
