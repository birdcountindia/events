import { lazy, Suspense } from 'react';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { usePageTitle } from '@/hooks/usePageTitle';
import { HeroSection } from './HeroSection';
import { SummaryPanel } from './SummaryPanel';
import { FeaturedEvents } from './FeaturedEvents';
import { TopSpeciesPanel } from './TopSpeciesPanel';
import { JoinCta } from './JoinCta';

// Heavy pieces (d3-geo map, Recharts) load in their own chunks.
const WhereDidPeopleBird = lazy(() => import('./WhereDidPeopleBird'));
const ParticipationPanel = lazy(() => import('./ParticipationPanel'));

const PanelFallback = ({ label }: { label: string }) => (
  <LoadingRegion label={label}>
    <Skeleton className="h-full min-h-72 w-full" />
  </LoadingRegion>
);

export default function HomePage() {
  usePageTitle(null);
  return (
    <div className="grid grid-cols-1 gap-x-7 gap-y-9 xl:grid-cols-12">
      <div className="xl:col-span-8">
        <HeroSection />
      </div>
      <div className="xl:col-span-4">
        <SummaryPanel />
      </div>

      <div className="xl:col-span-8">
        <FeaturedEvents />
      </div>
      <div className="xl:col-span-4">
        <Suspense fallback={<PanelFallback label="Loading map" />}>
          <WhereDidPeopleBird />
        </Suspense>
      </div>

      <div className="grid gap-7 md:grid-cols-2 xl:col-span-12 xl:grid-cols-[1fr_1.25fr_0.8fr]">
        <Suspense fallback={<PanelFallback label="Loading chart" />}>
          <ParticipationPanel />
        </Suspense>
        <TopSpeciesPanel />
        <div className="md:col-span-2 xl:col-span-1">
          <JoinCta />
        </div>
      </div>
    </div>
  );
}
