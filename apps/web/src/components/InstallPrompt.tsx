'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { APK_URL } from '@/lib/links';
import styles from './install.module.css';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

const KEY = 'rahi.installDismissed';
const WEEK = 7 * 86_400_000;

/** Offers the app to web visitors: the APK on Android, "Add to Home Screen" elsewhere. */
export function InstallPrompt() {
  const path = usePathname();
  const [platform, setPlatform] = useState<'android' | 'ios' | 'other' | null>(null);
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    // Not inside the Android app, an installed web app, or soon after "Not now".
    if (process.env.NEXT_PUBLIC_RAHI_TARGET === 'mobile') return;
    if (window.matchMedia('(display-mode: standalone)').matches) return;
    try {
      if (Date.now() - Number(localStorage.getItem(KEY)) < WEEK) return;
    } catch {
      // Storage is blocked; the banner can still be closed for this visit.
    }
    const ua = navigator.userAgent;
    const keep = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    window.addEventListener('beforeinstallprompt', keep);
    const timer = setTimeout(() => {
      setPlatform(/android/i.test(ua) ? 'android' : /iphone|ipad/i.test(ua) ? 'ios' : 'other');
    }, 5000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', keep);
    };
  }, []);

  function close() {
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {
      // Nothing to remember it in.
    }
    setPlatform(null);
  }

  // A computer is only asked when its browser can actually install the site.
  if (!platform || (platform === 'other' && !event)) return null;
  if (path.startsWith('/admin') || path.startsWith('/insights')) return null;

  return (
    <aside className={styles.banner} role="dialog" aria-label="Install Rahi">
      <img src="/icons/icon.svg" alt="" width={44} height={44} />
      <div className={styles.text}>
        <strong>Get the Rahi app</strong>
        <span>
          {platform === 'ios'
            ? 'Tap Share, then “Add to Home Screen”.'
            : 'Skip the rush from your home screen.'}
        </span>
      </div>
      {platform === 'android' ? (
        <a className={styles.action} href={APK_URL} onClick={close}>
          Download APK
        </a>
      ) : null}
      {event ? (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            void event.prompt();
            close();
          }}
        >
          Install
        </button>
      ) : null}
      <button type="button" className={styles.later} onClick={close}>
        Not now
      </button>
    </aside>
  );
}
