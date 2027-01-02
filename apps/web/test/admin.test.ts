import { expect, it } from 'vitest';

it('opens the admin panel with the admin key only', async () => {
  process.env.ADMIN_KEY = 'admin-secret';
  process.env.ANALYTICS_KEY = 'stats-secret';
  // The API reads its settings when it is loaded, as on the server.
  const { GET } = await import('../src/app/api/admin-status/route');
  const ask = (key: string) =>
    GET(new Request('http://x/api/admin-status/', { headers: { 'x-admin-key': key } }));
  expect((await ask('stats-secret')).status).toBe(403);
  const ok = await ask('admin-secret');
  expect(ok.status).toBe(200);
  expect(await ok.json()).toHaveProperty('analytics');
});
