'use client';

/* eslint-disable @next/next/no-img-element -- remote Wikimedia photos in a static export */
import type { PlaceKind } from '@rahi/core';
import { useEffect, useState } from 'react';
import { wikiPhoto } from '@/lib/wikiPhoto';
import { KindIcon } from './icons';
import styles from './app.module.css';

/** A place photo that fades in when it has loaded, with a soft placeholder until then. */
export function PlacePhoto({
  src: given,
  name,
  lat,
  lng,
  alt,
  kind,
  eager = false,
  className,
}: {
  src: string | null | undefined;
  /** With the location, used to find a photo when there is none. */
  name?: string;
  lat?: number;
  lng?: number;
  alt: string;
  kind: PlaceKind;
  eager?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [looked, setLooked] = useState<{ name: string; src: string | null }>();
  useEffect(() => {
    if (given || !name || lat === undefined || lng === undefined) return;
    let current = true;
    void wikiPhoto(name, lat, lng).then((src) => current && setLooked({ name, src }));
    return () => {
      current = false;
    };
  }, [given, name, lat, lng]);
  const src = given ?? (looked && looked.name === name ? looked.src : null);
  if (!src || failed) {
    return (
      <div className={styles.photoEmpty} aria-hidden="true">
        <KindIcon kind={kind} size={30} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      ref={(el) => {
        // Cached photos can finish before React attaches onLoad.
        if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
      }}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.5s ease' }}
    />
  );
}
