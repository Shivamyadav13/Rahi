import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value: string) => createHash('sha256').update(value).digest();

/** The admin panel has its own key: the analytics key can read counts but change nothing. */
export function isAdmin(request: Request): boolean {
  const key = process.env.ADMIN_KEY?.trim();
  const given = request.headers.get('x-admin-key') ?? '';
  return Boolean(key) && timingSafeEqual(digest(given), digest(key ?? ''));
}
