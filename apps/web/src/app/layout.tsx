import { InstallPrompt } from '@/components/InstallPrompt';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://rahi-cg.vercel.app'),
  keywords: [
    'Rahi',
    'crowd aware trip planner',
    'India travel',
    'less crowded places',
    'CG Groups',
  ],
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION },
  twitter: { card: 'summary', images: ['/icons/icon-512.png'] },
  title: 'Rahi — Go where you love. Skip the rush.',
  description:
    'Rahi helps you discover places, understand crowd patterns and plan better journeys at your own pace.',
  applicationName: 'Rahi',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: { capable: true, title: 'Rahi', statusBarStyle: 'default' },
  openGraph: {
    title: 'Rahi — Go where you love. Skip the rush.',
    description:
      'Be the one who didn’t. Discover places, understand the crowd and make every outing feel more yours.',
    type: 'website',
    siteName: 'Rahi',
    images: ['/icons/icon-512.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#12100e',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        {children}
        <InstallPrompt />
      </body>
    </html>
  );
}
