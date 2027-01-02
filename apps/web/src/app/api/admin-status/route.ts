import { createVercelApi } from '@rahi/api/vercel';
import { isAdmin } from '../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

const api = createVercelApi({ basePath: '/api' });

/** The counts and which settings are present (never their values), for the admin key only. */
export async function GET(request: Request): Promise<Response> {
  if (!isAdmin(request)) return Response.json({ error: 'forbidden' }, { status: 403 });
  const { env } = process;
  // Asked for on the server, so that no key ever goes into an address the browser requests.
  const url = new URL('/api/analytics/', request.url);
  url.searchParams.set('key', env.ANALYTICS_KEY?.trim() ?? '');
  url.searchParams.set('days', '30');
  const counts = await api(new Request(url));
  if (!counts.ok) return Response.json({ error: 'Set ANALYTICS_KEY.' }, { status: 500 });
  return Response.json(
    {
      analytics: await counts.json(),
      settings: {
        'Database (saves data)': Boolean(env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL),
        'BestTime busyness': Boolean(env.BESTTIME_API_KEY),
        'TomTom live traffic': Boolean(env.TOMTOM_KEY),
      },
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
