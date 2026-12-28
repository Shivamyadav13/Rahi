import type { Metadata } from 'next';
import { Insights } from '@/components/insights/Insights';

export const metadata: Metadata = {
  title: 'Insights · Rahi',
  description: 'Page views for the Rahi website and Android app.',
  robots: { index: false, follow: false },
};

export default function InsightsPage() {
  return <Insights />;
}
