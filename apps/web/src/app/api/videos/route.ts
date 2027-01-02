// Short videos (YouTube Shorts) for a city. Needs YOUTUBE_API_KEY; without it the list is empty.
import { getCity } from '@rahi/data';
import { unstable_cache } from 'next/cache';

export const dynamic = 'force-dynamic';

const YT = 'https://www.googleapis.com/youtube/v3';
const MAX_SECONDS = 90;

const reply = (videos: { id: string; title: string; channel: string }[], seconds: number) =>
  Response.json(
    { videos },
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': `public, s-maxage=${seconds}`,
      },
    },
  );

const secondsOf = (iso: string) => {
  const m = /^PT(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  return m ? Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0) : Infinity;
};

// Cached by city, not by URL, so added query text cannot force another paid search.
const search = unstable_cache(
  async (id: string) => {
    const city = getCity(id);
    if (!city) throw new Error('Unknown city');
    const key = process.env.YOUTUBE_API_KEY ?? '';
    const params = new URLSearchParams({
      part: 'id',
      type: 'video',
      videoDuration: 'short',
      videoEmbeddable: 'true',
      safeSearch: 'strict',
      maxResults: '25',
      q: `${city.name} hidden gems #shorts`,
      key,
    });
    const found = await fetch(`${YT}/search?${params}`);
    if (!found.ok) throw new Error(`YouTube search ${found.status}`);
    const ids = ((await found.json()).items as { id: { videoId: string } }[])
      .map((i) => i.id.videoId)
      .join(',');
    const details = await fetch(
      `${YT}/videos?${new URLSearchParams({ part: 'snippet,contentDetails', id: ids, key })}`,
    );
    if (!details.ok) throw new Error(`YouTube videos ${details.status}`);
    const items = (await details.json()).items as {
      id: string;
      snippet: { title: string; channelTitle: string };
      contentDetails: { duration: string };
    }[];
    const videos = items
      .filter((v) => secondsOf(v.contentDetails.duration) <= MAX_SECONDS)
      .slice(0, 10)
      .map((v) => ({ id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle }));
    return videos;
  },
  ['city-shorts-v1'],
  { revalidate: 604800 },
);

export async function GET(request: Request) {
  // Only known cities, so strangers cannot spend the quota on anything else.
  const id = new URL(request.url).searchParams.get('city') ?? '';
  if (!getCity(id) || !process.env.YOUTUBE_API_KEY) return reply([], 300);
  try {
    return reply(await search(id), 604800);
  } catch {
    return reply([], 300);
  }
}
