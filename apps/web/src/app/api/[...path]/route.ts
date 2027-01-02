// The Rahi API as a Vercel Function. The Android app's static export leaves this folder out
// (scripts/mobile.mjs) and calls the deployed API instead.
import { createVercelApi } from '@rahi/api/vercel';
import { after } from 'next/server';
import { loadPlaces } from '@/lib/customPlaces';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const handle = createVercelApi({ basePath: '/api', background: (task) => after(task) });

const withPlaces = async (request: Request) => {
  await loadPlaces();
  return handle(request);
};

export const GET = withPlaces;
export const POST = withPlaces;
export const OPTIONS = handle;
