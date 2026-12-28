import type { Metadata, Viewport } from 'next';
import { RahiApp } from '@/components/app/RahiApp';

export const metadata: Metadata = {
  title: 'Explore places and plan journeys · Rahi',
  description:
    'Explore places, check crowd patterns and plan a better time to go with Rahi.',
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function AppPage() {
  return <RahiApp />;
}
