import { BirdIcon, CalendarIcon, ChecklistIcon, UsersIcon } from '@/components/icons';
import { Card } from '@/components/ui/Card';
import { StatBlock } from '@/components/ui/StatBlock';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { MarkerBanner } from '@/components/collage/Highlighter';
import { Sparks } from '@/components/collage/doodles';
import { formatTimestampDate } from '@/lib/format';
import { useHomeSummary } from '@/hooks/queries';

/** Dark-green "Total events (all years)" panel with count-up stats. */
export function SummaryPanel() {
  const { data, isPending, isError, refetch, isRefetching } = useHomeSummary();

  return (
    <Card
      tone="panel"
      as="section"
      aria-labelledby="summary-title"
      className="flex h-full flex-col px-5 pt-5 pb-6 sm:px-6"
    >
      <Sparks aria-hidden className="absolute top-4 right-4 size-6 rotate-90 text-panel-ink/70" />
      <h2 id="summary-title" className="mb-4 text-sm font-bold tracking-[0.08em] uppercase">
        Total{' '}
        <span className="underline decoration-mustard decoration-2 underline-offset-4">events</span>{' '}
        (all years)
      </h2>
      {isError ? (
        <ErrorState
          compact
          className="text-ink"
          onRetry={() => refetch()}
          retrying={isRefetching}
        />
      ) : (
        <dl className="grid flex-1 grid-cols-2 [&>*]:border-panel-line [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(odd)]:border-r">
          {isPending ? (
            Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="p-3">
                <Skeleton className="h-9 w-24 !bg-white/10" />
                <Skeleton className="mt-2 h-3 w-16 !bg-white/10" />
              </div>
            ))
          ) : (
            <>
              <StatBlock
                className="px-2 py-3 sm:px-3"
                size="lg"
                countUp
                label="Events"
                value={data.totals.events}
                icon={<CalendarIcon />}
              />
              <StatBlock
                className="px-2 py-3 sm:px-3"
                size="lg"
                countUp
                label="Participants"
                hint="eBirders summed across events"
                value={data.totals.eBirders}
                icon={<UsersIcon />}
              />
              <StatBlock
                className="px-2 py-3 sm:px-3"
                size="lg"
                countUp
                label="Species"
                value={data.totals.species}
                icon={<BirdIcon />}
              />
              <StatBlock
                className="px-2 py-3 sm:px-3"
                size="lg"
                countUp
                label="Checklists"
                value={data.totals.checklists}
                icon={<ChecklistIcon />}
              />
            </>
          )}
        </dl>
      )}
      <MarkerBanner className="mx-auto mt-5 w-[92%] -rotate-2 text-lg !leading-tight sm:text-xl">
        Real people. Real birds.
        <br />
        Real impact.
      </MarkerBanner>
      {data && (
        <p className="mt-3 text-center text-[0.7rem] text-panel-muted">
          Updated {formatTimestampDate(data.asOf)}
        </p>
      )}
    </Card>
  );
}
