import { setCustomPlaces, type CustomPlace } from '@rahi/data';

/** Server only: the admin's places, kept in one hash of the Upstash database. */
const KEY = 'rahi:custom-places';

async function redis(command: string[]): Promise<unknown> {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('No database is connected.');
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Database error ${res.status}`);
  return ((await res.json()) as { result: unknown }).result;
}

export async function listPlaces(): Promise<CustomPlace[]> {
  return ((await redis(['HVALS', KEY])) as string[]).map((v) => JSON.parse(v) as CustomPlace);
}

export const savePlace = (place: CustomPlace) =>
  redis(['HSET', KEY, place.id, JSON.stringify(place)]);

export const removePlace = (id: string) => redis(['HDEL', KEY, id]);

let loadedAt = 0;

/** Brings this server instance up to date, at most twice a minute. Never fails a request. */
export async function loadPlaces(): Promise<void> {
  if (Date.now() - loadedAt < 30_000) return;
  loadedAt = Date.now();
  try {
    setCustomPlaces(await listPlaces());
  } catch {
    // The built-in places still work without the database.
  }
}
