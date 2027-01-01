// Metro stations around a city, read from OpenStreetMap so that no list is typed by hand.
import { getCity } from '@rahi/data';
import { metroFare } from '../../../lib/fare';

export const dynamic = 'force-dynamic';

const reply = (stations: { name: string; lat: number; lng: number }[], seconds: number) =>
  Response.json(
    { stations },
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': `public, s-maxage=${seconds}`,
      },
    },
  );

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('city') ?? '';
  const city = getCity(id);
  if (!city || !metroFare(id, 0)) return reply([], 3600);
  const around = `(around:30000,${city.lat},${city.lng})`;
  const query = `[out:json][timeout:20];(node["railway"="station"]["station"~"subway|light_rail|monorail"]${around};node["railway"="station"]["subway"="yes"]${around};);out;`;
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Rahi/1.5 (https://github.com/Shivamyadav13/Rahi)',
      },
      body: new URLSearchParams({ data: query }).toString(),
    });
    if (!res.ok) return reply([], 60);
    const { elements } = (await res.json()) as {
      elements: { lat: number; lon: number; tags?: Record<string, string> }[];
    };
    const byName = new Map<string, { name: string; lat: number; lng: number }>();
    for (const e of elements) {
      const name = e.tags?.['name:en'] ?? e.tags?.name;
      if (name) byName.set(name, { name, lat: e.lat, lng: e.lon });
    }
    const stations = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
    return reply(stations, stations.length ? 604800 : 60);
  } catch {
    return reply([], 60);
  }
}
