import { PLACES, getCity } from '@rahi/data';
import { unstable_cache } from 'next/cache';
import { readForecast } from '@/lib/busyness';

export const dynamic = 'force-dynamic';

/** Each new place costs BestTime credits, so only these are looked up. */
const DEFAULT_PLACES =
  'taj-mahal,jhansi-fort,junagarh-fort,banke-bihari,hawa-mahal,amber-fort,india-gate';

const week = unstable_cache(
  async (id: string) => {
    const place = PLACES.find((p) => p.id === id);
    const city = place && getCity(place.cityId);
    if (!place || !city) return { week: null, reason: 'unknown place' };
    const query = new URLSearchParams({
      api_key_private: process.env.BESTTIME_API_KEY ?? '',
      venue_name: place.name,
      venue_address: `${city.name}, ${city.state}, India`,
    });
    const res = await fetch(`https://besttime.app/api/v1/forecasts?${query}`, {
      method: 'POST',
      cache: 'no-store',
    });
    const body = await res.json().catch(() => ({}));
    // Never pass the key on, even if BestTime repeats it in a message.
    const said = String(body.message ?? '').replace(/pri_\w+/g, 'pri_***').slice(0, 300);
    // "No such venue" is remembered so it is not paid for again; other failures are retried.
    if (res.status === 404) return { week: null, reason: `BestTime 404: ${said}` };
    if (!res.ok) throw new Error(`BestTime ${res.status}: ${said}`);
    const week = readForecast(body, place);
    if (week) return { week, reason: null };
    const info = body.venue_info ?? {};
    const found = `${info.venue_name} (${info.venue_lat}, ${info.venue_lon ?? info.venue_lng})`;
    return {
      week,
      reason: `Rejected: status ${body.status}, ${said}, matched ${found}, expected ${place.lat}, ${place.lng}, days ${body.analysis?.length ?? 0}`,
    };
  },
  ['besttime-week-v3'],
  { revalidate: 14 * 86_400 },
);

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('place') ?? '';
  const allowed = (process.env.BESTTIME_PLACES || DEFAULT_PLACES).split(',').map((p) => p.trim());
  let data: { week: unknown; reason: string | null } = { week: null, reason: null };
  if (!process.env.BESTTIME_API_KEY) data.reason = 'BESTTIME_API_KEY is not set';
  else if (!allowed.includes(id) || !PLACES.some((p) => p.id === id))
    data.reason = 'place is not in the lookup list';
  else
    data = await week(id).catch((e: unknown) => ({
      week: null,
      reason: e instanceof Error ? e.message.replace(/pri_\w+/g, 'pri_***') : 'request failed',
    }));
  return Response.json(data, { headers: { 'Access-Control-Allow-Origin': '*' } });
}
