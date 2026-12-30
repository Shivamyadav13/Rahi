// Short videos (YouTube Shorts) for a city. Needs YOUTUBE_API_KEY; without it the list is empty.
import { getCity } from '@rahi/data';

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

export async function GET(request: Request) {
  // Only known cities, so strangers cannot spend the daily search quota on anything else.
  const city = getCity(new URL(request.url).searchParams.get('city') ?? '');
  const key = process.env.YOUTUBE_API_KEY;
  if (!city || !key) return reply([], 300);
  try {
    const search = new URLSearchParams({
      part: 'id',
      type: 'video',
      videoDuration: 'short',
      videoEmbeddable: 'true',
      safeSearch: 'strict',
      maxResults: '25',
      q: `${city.name} places to visit #shorts`,
      key,
    });
    const found = await fetch(`${YT}/search?${search}`);
    if (!found.ok) return reply([], 300);
    const ids = ((await found.json()).items as { id: { videoId: string } }[])
      .map((i) => i.id.videoId)
      .join(',');
    const details = await fetch(
      `${YT}/videos?${new URLSearchParams({ part: 'snippet,contentDetails', id: ids, key })}`,
    );
    if (!details.ok) return reply([], 300);
    const items = (await details.json()).items as {
      id: string;
      snippet: { title: string; channelTitle: string };
      contentDetails: { duration: string };
    }[];
    const videos = items
      .filter((v) => secondsOf(v.contentDetails.duration) <= MAX_SECONDS)
      .slice(0, 10)
      .map((v) => ({ id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle }));
    // Kept for a week: a new search for every visitor would use up the quota in a day.
    return reply(videos, 604800);
  } catch {
    return reply([], 300);
  }
}
