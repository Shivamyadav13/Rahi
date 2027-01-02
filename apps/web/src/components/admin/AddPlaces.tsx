'use client';

import { CITIES, PLACE_KINDS, type CustomPlace } from '@rahi/data';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import styles from './admin.module.css';

/** Adds and removes the admin's own places. */
export function AddPlaces({ adminKey }: { adminKey: string }) {
  const [places, setPlaces] = useState<CustomPlace[]>([]);
  const [message, setMessage] = useState('');

  const send = useCallback(
    async (init: RequestInit, query = '') => {
      const res = await fetch(`/api/admin-places/${query}`, {
        ...init,
        headers: { 'x-admin-key': adminKey, 'content-type': 'application/json' },
      });
      const body = (await res.json()) as { places?: CustomPlace[]; error?: string };
      if (body.places) setPlaces(body.places);
      setMessage(body.error ?? '');
      return res.ok;
    },
    [adminKey],
  );

  useEffect(() => {
    void send({});
  }, [send]);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = JSON.stringify(Object.fromEntries(new FormData(form)));
    if (await send({ method: 'POST', body })) {
      form.reset();
      setMessage('Saved. It can take a few minutes to appear in the app.');
    }
  }

  return (
    <section>
      <h2>Add a place</h2>
      <form onSubmit={add} className={styles.cards}>
        <select name="cityId" aria-label="City" required>
          {CITIES.filter((c) => c.status !== 'coming_soon').map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input name="name" aria-label="Place name" placeholder="Place name" required />
        <select name="kind" aria-label="Type" required>
          {PLACE_KINDS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <input
          name="lat"
          aria-label="Latitude"
          placeholder="Latitude"
          inputMode="decimal"
          required
        />
        <input
          name="lng"
          aria-label="Longitude"
          placeholder="Longitude"
          inputMode="decimal"
          required
        />
        <button type="submit">Add place</button>
      </form>
      <p role="status">{message}</p>
      <ul>
        {places.map((p) => (
          <li key={p.id}>
            {p.name} ({p.cityId}){' '}
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Remove ${p.name}?`)) {
                  void send({ method: 'DELETE' }, `?id=${encodeURIComponent(p.id)}`);
                }
              }}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
