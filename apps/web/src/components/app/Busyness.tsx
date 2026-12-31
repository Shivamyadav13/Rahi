'use client';

import { useEffect, useState } from 'react';
import { venueClock, type Busyness as Day } from '@/lib/busyness';
import { useI18n } from '@/lib/i18n';
import styles from './app.module.css';

const BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');

/** Today's busyness from BestTime. Nothing is drawn where there is no data. */
export function Busyness({ placeId }: { placeId: string }) {
  const { t } = useI18n();
  const [day, setDay] = useState<Day | null>(null);
  const { day: today, index } = venueClock(new Date());

  useEffect(() => {
    let live = true;
    setDay(null);
    fetch(`${BASE}/busyness/?place=${encodeURIComponent(placeId)}`)
      .then((r) => r.json() as Promise<{ week: Day[] | null }>)
      .then((body) => {
        if (live) setDay(body.week?.find((d) => d.day === today) ?? null);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [placeId, today]);

  if (!day) return null;
  return (
    <section className={styles.busy}>
      <h3>{t('busy.title')}</h3>
      <div className={styles.busyBars} role="img" aria-label={t('busy.title')}>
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
