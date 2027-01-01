'use client';

import { useEffect, useState } from 'react';
import type { StopOption } from './types';

const BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');

export function useMetroStations(cityId: string): StopOption[] {
  const [got, setGot] = useState<{ cityId: string; stations: StopOption[] }>({
    cityId: '',
    stations: [],
  });
  useEffect(() => {
    const stop = new AbortController();
    fetch(`${BASE}/stations/?city=${encodeURIComponent(cityId)}`, { signal: stop.signal })
      .then((r) => r.json())
      .then((d: { stations?: StopOption[] }) =>
        setGot({
          cityId,
          stations: (d.stations ?? []).map((s) => ({ ...s, name: `${s.name} (Metro)` })),
        }),
      )
      .catch(() => {});
    return () => stop.abort();
  }, [cityId]);
  return got.cityId === cityId ? got.stations : [];
}
