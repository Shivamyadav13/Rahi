import { RahiApp } from '@/components/app/RahiApp';
import { Site } from '@/components/site/Site';

export default function Home() {
  // The Android app opens straight into the planner. It must render here rather than redirect to
  // /app/: Capacitor serves the root index.html for every extension-less path.
  return process.env.NEXT_PUBLIC_RAHI_TARGET === 'mobile' ? <RahiApp /> : <Site />;
}
