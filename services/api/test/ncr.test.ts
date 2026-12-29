import { describe, expect, it } from 'vitest';
import { createVercelApi } from '../src/vercel';

describe('Delhi NCR journeys', () => {
  it('suggests a way from Noida to a place in Delhi', async () => {
    const api = createVercelApi({ basePath: '/api' });
    const get = async (path: string) => (await api(new Request(`http://x/api/${path}`))).json();
    const delhi = (await get('places?cityId=delhi')) as { places: { id: string; kind: string }[] };
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    const res = await api(
      new Request('http://x/api/journey', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          deviceId: '3f2b8c1a-9d4e-4b7a-8c2f-1a2b3c4d5e6f',
          cityId: 'noida',
          origin: { lat: 28.57, lng: 77.32 },
          destinationId: delhi.places.find((p) => p.kind !== 'station')!.id,
          desired: `${tomorrow}T11:00`,
          flexMins: 60,
          modes: ['road', 'car', 'bus'],
        }),
      }),
    );
    const body = (await res.json()) as { suggestion: unknown; distanceKm: number };
    process.stdout.write(`NCR ${res.status} ${JSON.stringify(body).slice(0, 300)}\n`);
    expect(res.status).toBe(200);
    expect(body.suggestion).toBeTruthy();
  });
});
