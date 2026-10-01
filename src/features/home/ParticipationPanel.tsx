import { useMemo } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { HandNote } from '@/components/collage/HandNote';
import { YearBarChart } from '@/components/charts/YearBarChart';
import { useHomeSummary, useToday } from '@/hooks/queries';

/** eBirders per year, all events. Lazy-loaded with Recharts. */
export default function ParticipationPanel() {
  const { data, isPending, isError, refetch, isRefetching } = useHomeSummary();
  const currentYear = Number(useToday().slice(0, 4));
  const series = useMemo(
    () =>
      (data?.participationByYear ?? []).map((p) => ({
        year: p.year,
        value: p.eBirders,
        partial: p.year === currentYear,
      })),
    [data, currentYear],
  );
  // Only claim growth when the data shows it (complete years only).
  const complete = series.filter((s) => !s.partial);
  const growing =
    complete.length >= 2 && (complete[complete.length - 1]?.value ?? 0) > (complete[0]?.value ?? 0);

  return (
    <section
      aria-labelledby="participation-title"
      className="relative h-full border-2 border-hairline bg-surface p-5"
    >
      <SectionHeading
        id="participation-title"
        title="Participation over the years"
        size="sm"
        sparks
      />
      <p className="mt-1 text-xs text-muted">
        eBirders across all BCI events{series.some((s) => s.partial) ? ' · * year in progress' : ''}
      </p>
      <div className="mt-4 grid grid-cols-[1fr_auto] items-center gap-2">
        {isError ? (
          <ErrorState
            compact
            className="col-span-2"
            onRetry={() => refetch()}
            retrying={isRefetching}
          />
        ) : isPending ? (
          <LoadingRegion label="Loading chart" className="col-span-2">
            <Skeleton className="h-[200px] w-full" />
          </LoadingRegion>
        ) : series.length === 0 ? (
          <EmptyState compact className="col-span-2">
            No yearly figures yet.
          </EmptyState>
        ) : (
          <>
            <YearBarChart
              data={series}
              valueLabel="eBirders"
              title="eBirders per year, all events"
            />
            {growing && (
              <HandNote
                arrow="down-left"
                arrowPlacement="below"
                rotate={-10}
                className="w-20 text-lg"
              >
                {'Growing\nevery\nyear!'}
              </HandNote>
            )}
          </>
        )}
      </div>
    </section>
  );
}
