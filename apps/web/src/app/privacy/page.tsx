import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy | Rahi',
  description: 'What data Rahi uses, where it goes and how long it is kept.',
};

const SECTIONS: readonly [string, readonly string[]][] = [
  ['No account', ['Rahi does not ask for your name, email address or phone number.']],
  [
    'Kept in your browser or app',
    [
      'Saved places, your city, language and settings.',
      'A random device ID that is not linked to your name.',
    ],
  ],
  [
    'Sent to our server',
    [
      'Your destination, travel time and starting location, to plan a trip. The starting location is not stored.',
      'Crowd reports and plans, with the device ID. These expire within 72 hours.',
      'Page views: the page name, website or app, and the device ID, to count visits.',
    ],
  ],
  [
    'Other services',
    [
      'YouTube receives your IP address when videos or thumbnails load.',
      'Map providers (OpenFreeMap, TomTom) receive your IP address and the map area you view. With live traffic, route details go to TomTom.',
      'Google Maps, Uber, Rapido, Instagram, Pinterest and WhatsApp receive data when you open their links or buttons, which can include your pickup point or destination.',
      'GitHub receives your IP address when the app checks for an update.',
      'Our hosting provider, Vercel, may log request details such as your IP address.',
    ],
  ],
  [
    'Your choices',
    [
      'You can refuse location access and choose a starting place yourself.',
      'Clearing the site or app data removes what is kept on your device.',
    ],
  ],
];

export default function Privacy() {
  return (
    <main style={{ maxWidth: 680, margin: '0 auto', padding: '40px 20px', lineHeight: 1.6 }}>
      <p>
        <Link href="/">← Rahi</Link>
      </p>
      <h1>Privacy</h1>
      <p>Last updated: 2 January 2027</p>
      {SECTIONS.map(([title, points]) => (
        <section key={title}>
          <h2>{title}</h2>
          <ul>
            {points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Questions</h2>
      <p>
        <a href="https://github.com/Shivamyadav13/Rahi/issues">Contact us on GitHub</a>. Issues
        there are public, so do not include personal details.
      </p>
    </main>
  );
}
