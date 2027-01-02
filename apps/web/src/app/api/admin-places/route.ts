import { createHash, timingSafeEqual } from 'node:crypto';
import { PLACE_KINDS, getCity, getPlace } from '@rahi/data';
import { listPlaces, removePlace, savePlace } from '@/lib/customPlaces';

export const dynamic = 'force-dynamic';

const digest = (value: string) => createHash('sha256').update(value).digest();

function allowed(request: Request): boolean {
  const key = process.env.ANALYTICS_KEY?.trim();
  const given = request.headers.get('x-admin-key') ?? '';
  return Boolean(key) && timingSafeEqual(digest(given), digest(key ?? ''));
}

const fail = (error: string, status = 400) => Response.json({ error }, { status });

async function answer(request: Request, action: () => Promise<unknown>): Promise<Response> {
  if (!allowed(request)) return fail('Wrong admin key.', 403);
  try {
    await action();
    return Response.json(
      { places: await listPlaces() },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Something went wrong.', 500);
  }
}

export const GET = (request: Request) => answer(request, async () => undefined);

export async function POST(request: Request): Promise<Response> {
  if (!allowed(request)) return fail('Wrong admin key.', 403);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = String(body?.name ?? '').trim();
  const kind = String(body?.kind ?? '');
  const city = getCity(String(body?.cityId ?? ''));
  const lat = Number(body?.lat);
  const lng = Number(body?.lng);
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!city || !PLACE_KINDS.includes(kind)) return fail('Choose a city and a type.');
  if (name.length > 60 || slug.length < 2)
    return fail('Enter a name in English, up to 60 letters.');
  // About 75 km, which also catches swapped or missing coordinates.
  if (!(Math.abs(lat - city.lat) < 0.7 && Math.abs(lng - city.lng) < 0.7)) {
    return fail('Those coordinates are not near that city.');
  }
  const id = `${slug}-${city.id}`.slice(0, 64);
  if (getPlace(slug)?.cityId === city.id) return fail('That place is already in the app.');
  return answer(request, () => savePlace({ id, cityId: city.id, name, kind, lat, lng }));
}

export const DELETE = (request: Request) =>
  answer(request, () => removePlace(new URL(request.url).searchParams.get('id') ?? ''));
