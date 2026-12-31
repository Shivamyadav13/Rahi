'use client';

import { useEffect, useState } from 'react';
import { venueClock, type Busyness as Day } from '@/lib/busyness';
import { useI18n } from '@/lib/i18n';
import styles from './app.module.css';

const BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');

/** The forecast for one weekday (today by default), or null where there is none. */
export function useBusyness(placeId: string, weekday?: number): Day | null {
  const [found, setFound] = useState<{ id: string; day: Day } | null>(null);
  const today = weekday ?? venueClock(new Date()).day;

  useEffect(() => {
    let live = true;
    fetch(`${BASE}/busyness/?place=${encodeURIComponent(placeId)}`)
      .then((r) => r.json() as Promise<{ week: Day[] | null }>)
      .then((body) => {
        const day = body.week?.find((d) => d.day === today);
        if (live) setFound(day ? { id: placeId, day } : null);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [placeId, today]);

  return found && found.id === placeId && found.day.day === today ? found.day : null;
}

export function Busyness({ day, at, title }: { day: Day; at?: number; title?: string }) {
  const { t } = useI18n();
  const index = at ?? venueClock(new Date()).index;
  const heading = title ?? t('busy.title');

  return (
    <section className={styles.busy}>
      <h3>{heading}</h3>
      <div className={styles.busyBars} role="img" aria-label={heading}>
        {day.hours.map((value, i) => (
          <span
            key={i}
            className={i === index ? styles.busyNow : undefined}
            style={{ height: `${Math.max(3, Math.min(100, value))}%` }}
          />
        ))}
      </div>
      <div className={styles.busyAxis} aria-hidden="true">
        <span>6 AM</span>
        <span>12 PM</span>
        <span>6 PM</span>
        <span>12 AM</span>
        <span>5 AM</span>
      </div>
      <small>{t('busy.source')}</small>
    </section>
  );
}
