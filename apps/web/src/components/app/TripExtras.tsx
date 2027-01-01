'use client';

import { Banknote, CircleParking, Droplets, Toilet, TrainFront, Utensils } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { appRides, fareRange, metroFare } from '@/lib/fare';
import styles from './app.module.css';

const NEARBY = [
  { key: 'extras.toilets', query: 'public toilets', Icon: Toilet },
  { key: 'extras.parking', query: 'parking', Icon: CircleParking },
  { key: 'extras.water', query: 'drinking water', Icon: Droplets },
  { key: 'extras.food', query: 'food', Icon: Utensils },
  { key: 'extras.atm', query: 'ATM', Icon: Banknote },
] as const;

/** A rough fare for the suggested way, and map searches for what is near the destination. */
export function TripExtras({
  place,
  cityId,
  mode,
  km,
}: {
  place: string;
  cityId: string;
  mode: string;
  km: number;
}) {
  const { t } = useI18n();
  // The server gives the straight-line distance; roads are usually about 30% longer.
  const road = km * 1.3;
  // Long trips between cities are not metro rides.
  const metro = road <= 60 ? metroFare(cityId, road) : null;
  const fare = mode === 'metro' ? metro : fareRange(mode, road);
  return (
    <div className={styles.extras}>
      {km > 0 ? (
        <>
          <div className={styles.fare}>
            <span>Distance to {place} (approx. by road)</span>
            <strong>{road < 1 ? `${Math.round(road * 1000)} m` : `${road.toFixed(1)} km`}</strong>
          </div>
          {mode === 'road' ? (
            <>
              {appRides(road).map((r) => (
                <div key={r.name} className={styles.fare}>
                  <span>{r.name}</span>
                  <strong>{`₹${r.low}–${r.high}`}</strong>
                </div>
              ))}
              <small>{t('extras.costNote')}</small>
            </>
          ) : fare ? (
            <div className={styles.fare}>
              <span>{t('extras.cost')}</span>
              <strong>
                {fare[1] === 0
                  ? '₹0'
                  : fare[0] === fare[1]
                    ? `₹${fare[0]}`
                    : `₹${fare[0]}–${fare[1]}`}
              </strong>
              <small>{t('extras.costNote')}</small>
            </div>
          ) : null}
          {metro && mode !== 'metro' ? (
            <div className={styles.fare}>
              <span>Metro</span>
              <strong>{`₹${metro[0]}–${metro[1]}`}</strong>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={`https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=${encodeURIComponent(place)}`}
              >
                Metro route in Google Maps
              </a>
            </div>
          ) : null}
        </>
      ) : null}
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`}
      >
        Directions in Google Maps
      </a>
      <h3>{t('extras.nearby')}</h3>
      <div className={styles.nearby}>
        {metroFare(cityId, 0) ? (
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`metro station near ${place}`)}`}
          >
            <TrainFront size={20} aria-hidden="true" />
            Metro station
          </a>
        ) : null}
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
