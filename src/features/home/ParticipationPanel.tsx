import { useMemo } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { HandNote } from '@/components/collage/HandNote';
import { YearBarChart } from '@/components/charts/YearBarChart';
import { useHomeSummary } from '@/hooks/queries';

/**
 * eBirders per year for the count with the longest history in the outputs
 * (each year is a finished edition). Lazy-loaded with Recharts.
 */
export default function ParticipationPanel() {
  const { data, isPending, isError, refetch, isRefetching } = useHomeSummary();
  const series = useMemo(
    () => (data?.participationByYear ?? []).map((p) => ({ year: p.year, value: p.eBirders })),
    [data],
  );
  const source = data?.participationSource?.name;
  // Only claim "growing every year" when every edition beat the one before.
  const growing =
    series.length >= 3 && series.every((s, i) => i === 0 || s.value > (series[i - 1]?.value ?? 0));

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
        {source ? `eBirders per year, ${source}` : 'eBirders per year'}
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
              title={source ? `eBirders per year, ${source}` : 'eBirders per year'}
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
