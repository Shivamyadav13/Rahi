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
    if (!place || !city) return null;
    const query = new URLSearchParams({
      api_key_private: process.env.BESTTIME_API_KEY ?? '',
      venue_name: place.name,
      venue_address: `${city.name}, ${city.state}, India`,
    });
    const res = await fetch(`https://besttime.app/api/v1/forecasts?${query}`, {
      method: 'POST',
      cache: 'no-store',
    });
    // "No such venue" is remembered so it is not paid for again; other failures are retried.
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`BestTime ${res.status}`);
    return readForecast(await res.json(), place);
  },
  ['besttime-week-v2'],
  { revalidate: 14 * 86_400 },
);

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('place') ?? '';
  const allowed = (process.env.BESTTIME_PLACES || DEFAULT_PLACES).split(',').map((p) => p.trim());
  let data = null;
  if (process.env.BESTTIME_API_KEY && allowed.includes(id) && PLACES.some((p) => p.id === id)) {
    data = await week(id).catch(() => null);
  }
  return Response.json({ week: data }, { headers: { 'Access-Control-Allow-Origin': '*' } });
}
