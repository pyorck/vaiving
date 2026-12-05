import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export const COOKIE = 'vv_admin';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const sign = (payload: string, secret: string) => createHmac('sha256', secret).update(payload).digest('base64url');

export function createSessionToken(secret: string, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ exp: now + MAX_AGE_MS })).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(token: string | undefined, secret: string, now = Date.now()) {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp: number };
    return typeof exp === 'number' && exp > now;
  } catch {
    return false;
  }
}

export function passwordMatches(given: string, expected: string) {
  // Compare hashes so the comparison takes the same time whatever the length.
  const a = createHmac('sha256', 'vv').update(given).digest();
  const b = createHmac('sha256', 'vv').update(expected).digest();
  return timingSafeEqual(a, b);
}

export const cookieOptions = (isProd: boolean) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: isProd,
  maxAge: MAX_AGE_MS,
  path: '/',
});

export function isAdmin(req: Request, secret: string) {
  return verifySessionToken(req.cookies?.[COOKIE], secret);
}

/** For API routes: 401 JSON when not logged in. */
export const requireAdminApi = (secret: string) => (req: Request, res: Response, next: NextFunction) => {
  if (isAdmin(req, secret)) return next();
  res.status(401).json({ error: 'Log in to the admin to use this endpoint.' });
};

/** For admin pages: redirect to the login page when not logged in. */
export const requireAdminPage = (secret: string) => (req: Request, res: Response, next: NextFunction) => {
  if (isAdmin(req, secret)) return next();
  res.redirect(302, '/admin/login');
};

/** Very small in-memory limiter for login attempts (per IP). */
export function loginLimiter(max = 10, windowMs = 15 * 60 * 1000) {
  const hits = new Map<string, { count: number; reset: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.reset < now) {
      hits.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      res.status(429).json({ error: 'Too many login attempts. Wait 15 minutes and try again.' });
      return;
    }
    next();
  };
}
