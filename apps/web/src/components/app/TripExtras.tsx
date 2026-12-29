'use client';

import { Banknote, CircleParking, Droplets, Toilet, Utensils } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { fareRange } from '@/lib/fare';
import styles from './app.module.css';

const NEARBY = [
  { key: 'extras.toilets', query: 'public toilets', Icon: Toilet },
  { key: 'extras.parking', query: 'parking', Icon: CircleParking },
  { key: 'extras.water', query: 'drinking water', Icon: Droplets },
  { key: 'extras.food', query: 'food', Icon: Utensils },
  { key: 'extras.atm', query: 'ATM', Icon: Banknote },
] as const;

/** A rough fare for the suggested way, and map searches for what is near the destination. */
export function TripExtras({ place, mode, km }: { place: string; mode: string; km: number }) {
  const { t } = useI18n();
  const fare = fareRange(mode, km);
  return (
    <div className={styles.extras}>
      {fare ? (
        <div className={styles.fare}>
          <span>{t('extras.cost')}</span>
          <strong>{fare[1] === 0 ? '₹0' : `₹${fare[0]}–${fare[1]}`}</strong>
          <small>{t('extras.costNote')}</small>
        </div>
      ) : null}
      <h3>{t('extras.nearby')}</h3>
      <div className={styles.nearby}>
        {NEARBY.map(({ key, query, Icon }) => (
          <a
            key={key}
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${query} near ${place}`)}`}
          >
            <Icon size={20} aria-hidden="true" />
            {t(key)}
          </a>
        ))}
      </div>
    </div>
  );
}
