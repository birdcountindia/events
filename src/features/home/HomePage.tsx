import { lazy, Suspense } from 'react';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { usePageTitle } from '@/hooks/usePageTitle';
import { PhotoBanner } from './PhotoBanner';
import { BirdingMomentsCarousel } from './BirdingMomentsCarousel';
import { EventCarousel } from './EventCarousel';
import { FeaturedEvents } from './FeaturedEvents';
import { TopSpeciesPanel } from './TopSpeciesPanel';
import { JoinCta } from './JoinCta';
import { DataDisclaimer } from '@/components/ui/Disclaimers';

// Recharts loads in its own chunk.
const ParticipationPanel = lazy(() => import('./ParticipationPanel'));

export default function HomePage() {
  usePageTitle(null);
  return (
    <div className="space-y-12">
      <FeaturedEvents />
      <PhotoBanner />
      <BirdingMomentsCarousel />
      <EventCarousel />
      <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-[1fr_1.25fr_0.8fr]">
        <Suspense
          fallback={
            <LoadingRegion label="Loading chart">
              <Skeleton className="h-full min-h-72 w-full" />
            </LoadingRegion>
          }
        >
          <ParticipationPanel />
        </Suspense>
        <TopSpeciesPanel />
        <div className="md:col-span-2 xl:col-span-1">
          <JoinCta />
        </div>
      </div>
      <DataDisclaimer />
    </div>
  );
}
