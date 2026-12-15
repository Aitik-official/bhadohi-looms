import crypto from 'crypto';
import { NextRequest } from 'next/server';

export const CUSTOMER_COOKIE_NAME = 'carpet_haven_customer';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecret(): string | null {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

export function createCustomerToken(userId: string): string {
  const secret = getSecret();
  if (!secret) throw new Error('SESSION_SECRET is not configured');
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, role: 'customer', exp: Date.now() + SESSION_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyCustomerToken(token: string | undefined): string | null {
  if (!token) return null;
  const secret = getSecret();
  if (!secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    if (
      decoded.role === 'customer' &&
      typeof decoded.sub === 'string' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    ) {
      return decoded.sub;
    }
    return null;
  } catch {
    return null;
  }
}

export function getCustomerIdFromRequest(req: NextRequest): string | null {
  const token = req.cookies.get(CUSTOMER_COOKIE_NAME)?.value;
  return verifyCustomerToken(token);
}
