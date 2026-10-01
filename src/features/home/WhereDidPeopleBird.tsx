import { RegionMap } from '@/components/maps/RegionMap';
import { NorthArrow } from '@/components/collage/doodles';
import { HandNote } from '@/components/collage/HandNote';
import { MagpieRobinCharacter } from '@/components/collage/birds';
import { Tape } from '@/components/collage/Tape';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { useHomeSummary } from '@/hooks/queries';

/** Home map panel: checklist density by state across all events. Lazy-loaded. */
export default function WhereDidPeopleBird() {
  const { data, isPending, isError, refetch, isRefetching } = useHomeSummary();

  return (
    <section
      aria-labelledby="where-title"
      className="relative flex h-full flex-col border-2 border-hairline bg-surface px-4 pt-5 pb-4 sm:px-5"
    >
      <Tape className="-top-3 right-8" rotate={8} tone="blue" />
      <h2
        id="where-title"
        className="w-fit -rotate-2 bg-mustard px-3 py-1.5 font-display text-2xl !leading-[1] text-on-accent shadow-brut-sm sm:text-[1.7rem]"
      >
        Where did people bird?
      </h2>
      <p className="mt-3 text-xs text-muted">
        Checklists per state and union territory, all events.
      </p>
      <div className="mt-3 flex-1">
        {isError ? (
          <ErrorState compact onRetry={() => refetch()} retrying={isRefetching} />
        ) : isPending ? (
          <LoadingRegion label="Loading map">
            <Skeleton className="aspect-[9/10] w-full" />
          </LoadingRegion>
        ) : (
          <RegionMap
            layerKey="states"
            regions={data.stateDensity}
            label="Map of India showing checklists per state"
            aside={<NorthArrow aria-hidden className="hidden h-10 w-6 text-ink sm:block" />}
          />
        )}
      </div>
      {/* Annotations sit below the map, never on it. */}
      <div aria-hidden className="mt-2 flex items-end justify-end gap-2">
        <HandNote arrow="down-right" rotate={-8} className="text-lg">
          {'From mountains\nto coasts'}
        </HandNote>
        <MagpieRobinCharacter className="h-16 text-ink" />
      </div>
    </section>
  );
}
