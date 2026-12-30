'use client';

import { useEffect, useState } from 'react';
import styles from './app.module.css';

const BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');

export interface Short {
  id: string;
  title: string;
  channel: string;
}

export function useCityShorts(cityId: string): Short[] {
  const [got, setGot] = useState<{ cityId: string; videos: Short[] }>({ cityId: '', videos: [] });
  useEffect(() => {
    const stop = new AbortController();
    fetch(`${BASE}/videos/?city=${encodeURIComponent(cityId)}`, { signal: stop.signal })
      .then((r) => r.json())
      .then((d: { videos: Short[] }) => setGot({ cityId, videos: d.videos ?? [] }))
      .catch(() => {});
    return () => stop.abort();
  }, [cityId]);
  return got.cityId === cityId ? got.videos : [];
}

/** A swipe feed of vertical clips. A player loads only when tapped, and one plays at a time. */
export function CityShorts({ videos }: { videos: Short[] }) {
  const [playing, setPlaying] = useState('');
  return (
    <div className={styles.reels}>
      {videos.map((v) => (
        <figure key={v.id} className={styles.short}>
          {playing === v.id ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1`}
              title={v.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button type="button" onClick={() => setPlaying(v.id)} aria-label={v.title}>
              <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
              <span aria-hidden="true">▶</span>
            </button>
          )}
          <figcaption>
            {v.title} ({v.channel}, YouTube)
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
