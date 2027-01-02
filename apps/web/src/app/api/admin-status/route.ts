import { createHash, timingSafeEqual } from 'node:crypto';

export const dynamic = 'force-dynamic';

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Which settings are present, never their values. Needs the analytics key. */
export function GET(request: Request): Response {
  const { env } = process;
  const key = env.ANALYTICS_KEY?.trim();
  const given = request.headers.get('x-admin-key') ?? '';
  if (!key || !timingSafeEqual(digest(given), digest(key))) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }
  return Response.json(
    {
      'Database (saves data)': Boolean(env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL),
      'BestTime busyness': Boolean(env.BESTTIME_API_KEY),
      'TomTom live traffic': Boolean(env.TOMTOM_KEY),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
