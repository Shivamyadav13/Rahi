'use client';

import { CITIES, PLACES } from '@rahi/data';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import type { AnalyticsResponse } from '@/lib/api';
import styles from './admin.module.css';
import { AddPlaces } from './AddPlaces';

/** A read-only overview: visits, which services are set up, and what is in the catalogue. */
export function Admin() {
  const [key, setKey] = useState('');
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [status, setStatus] = useState<Record<string, boolean> | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/admin-status/', { headers: { 'x-admin-key': key } });
      if (!res.ok) throw new Error('sign in');
      const body = (await res.json()) as {
        analytics: AnalyticsResponse;
        settings: Record<string, boolean>;
      };
      setData(body.analytics);
      setStatus(body.settings);
    } catch {
      setError('Could not sign in. Check the key and your connection.');
    }
  }

  if (!data) {
    return (
      <main className={styles.page}>
        <h1>Rahi admin</h1>
        <form onSubmit={signIn}>
          <input
            type="password"
            aria-label="Admin key"
            placeholder="Admin key"
            autoComplete="current-password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />{' '}
          <button type="submit">Sign in</button>
        </form>
        {error ? <p role="alert">{error}</p> : null}
      </main>
    );
  }

  const needle = query.trim().toLowerCase();
  const rows = CITIES.filter((c) => c.status !== 'coming_soon')
    .map((c) => ({ city: c, places: PLACES.filter((p) => p.cityId === c.id) }))
    .filter(
      ({ city, places }) =>
        !needle ||
        `${city.name} ${city.state} ${places.map((p) => p.name).join(' ')}`
          .toLowerCase()
          .includes(needle),
    );

  return (
    <main className={styles.page}>
      <h1>Rahi admin</h1>
      <div className={styles.cards}>
        {(['web', 'app'] as const).map((p) => (
          <div key={p} className={styles.card}>
            <span>{p === 'web' ? 'Website' : 'Android app'}, last 7 days</span>
            <strong>{data[p].last7.views}</strong>
            <span>views · {data[p].today.views} today</span>
          </div>
        ))}
      </div>
      <Link href="/insights/">Detailed charts</Link>
      <h2>Services</h2>
      {status ? (
        <ul>
          {Object.entries(status).map(([name, on]) => (
            <li key={name}>
              {name}: <b>{on ? 'Set up' : 'Not set up'}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p>Service status is unavailable.</p>
      )}
      <AddPlaces adminKey={key} />
      <h2>Cities and places</h2>
      <input
        aria-label="Search cities and places"
        placeholder="Search city, state or place"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className={styles.scroll}>
        <table>
          <thead>
            <tr>
              <th>City</th>
              <th>State</th>
              <th>Places</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ city, places }) => (
              <tr key={city.id}>
                <td>{city.name}</td>
                <td>{city.state}</td>
                <td>
                  <details>
                    <summary>{places.length}</summary>
                    {places.map((p) => p.name).join(', ')}
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
