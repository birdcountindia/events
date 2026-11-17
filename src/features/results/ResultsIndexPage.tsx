import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { DataStage } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatDateRange, formatTimestampDate } from '@/lib/format';
import { DATA_STAGE_LABEL, headlineStats } from '@/lib/eventPresentation';
import { useEvents, type EventWithStatus } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { StatBlock, StatRow } from '@/components/ui/StatBlock';
import { Chip } from '@/components/ui/Chip';
import { ArrowRight } from '@/components/icons';
import { StatusChip } from '@/components/events/StatusChip';
import { DataDisclaimer } from '@/components/ui/Disclaimers';

type StageFilter = 'all' | Exclude<DataStage, 'none'>;

const FILTERS: { key: StageFilter; label: string }[] = [
  { key: 'all', label: 'All results' },
  { key: 'live', label: 'Live' },
  { key: 'preliminary', label: 'Preliminary' },
  { key: 'final', label: 'Final' },
];

const STAGE_TONE = { live: 'live', preliminary: 'date', final: 'forest' } as const;

function ResultRow({ event }: { event: EventWithStatus }) {
  const stage = event.dataStage as Exclude<DataStage, 'none'>;
  return (
    <li>
      <Link
        to={`/events/${event.slug}/results`}
        className="group grid gap-4 border-2 border-line bg-surface p-4 shadow-brut-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-brut sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)_auto] lg:items-center"
      >
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap gap-1.5">
            <Chip tone={STAGE_TONE[stage]}>{DATA_STAGE_LABEL[stage]}</Chip>
            <StatusChip status={event.status} wording="long" />
          </div>
          <p className="font-display text-xl break-words !leading-tight sm:text-2xl">
            {event.name}
          </p>
          <p className="mt-1 text-sm text-muted">
            {formatDateRange(event.startDate, event.endDate)}
            {event.lastUpdated && <> · Updated {formatTimestampDate(event.lastUpdated)}</>}
          </p>
        </div>
        <StatRow>
          {headlineStats(event.stats).map((s) => (
            <StatBlock key={s.key} label={s.label} value={s.value} pending={s.pending} />
          ))}
        </StatRow>
        <span className="flex items-center justify-end gap-1.5 text-sm font-bold">
          Results <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    </li>
  );
}

/** Cross-event results: every count with published figures, by reporting stage. */
export default function ResultsIndexPage() {
  usePageTitle('Results');
  const [params, setParams] = useSearchParams();
  const requested = params.get('stage') as StageFilter | null;
  const stage: StageFilter = FILTERS.some((f) => f.key === requested)
    ? (requested as StageFilter)
    : 'all';
  const { data: events, isPending, isError, refetch, isRefetching } = useEvents();

  const withResults = useMemo(
    () => (events ?? []).filter((e) => e.dataStage !== 'none' && e.hasResults !== false),
    [events],
  );
  const shown = withResults
    .filter((e) => stage === 'all' || e.dataStage === stage)
    .sort((a, b) => b.endDate.localeCompare(a.endDate));
  const awaiting = (events ?? []).filter((e) => e.dataStage === 'none' && e.hasResults !== false);
  const count = (k: StageFilter) =>
    k === 'all' ? withResults.length : withResults.filter((e) => e.dataStage === k).length;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Results' }]} />
      <SectionHeading
        level={1}
        size="lg"
        title="Results"
        description="Live summaries, preliminary and final results from every count, newest first."
      />

      <div role="group" aria-label="Filter by reporting stage" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={stage === f.key}
            onClick={() => setParams(f.key === 'all' ? {} : { stage: f.key }, { replace: true })}
            className={cn(
              'border-2 border-line px-3.5 py-2 text-sm font-bold uppercase',
              stage === f.key
                ? 'bg-mustard text-on-accent shadow-brut-sm'
                : 'bg-surface hover:bg-surface-2',
            )}
          >
            {f.label} {!isPending && <span className="font-normal">({count(f.key)})</span>}
          </button>
        ))}
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
      ) : isPending ? (
        <LoadingRegion label="Loading results" className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </LoadingRegion>
      ) : shown.length === 0 ? (
        <EmptyState>No results at this stage right now.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {shown.map((e) => (
            <ResultRow key={e.slug} event={e} />
          ))}
        </ul>
      )}

      {awaiting.length > 0 && (
        <section aria-labelledby="awaiting-title">
          <h2 id="awaiting-title" className="mb-3 font-display text-xl">
            Awaiting results{' '}
            <span className="font-sans text-sm font-normal text-muted normal-case">
              ({awaiting.length})
            </span>
          </h2>
          {/* A single divided list: compact and gap-free whatever the number of events. */}
          <ul className="divide-y divide-hairline border-2 border-dashed border-hairline bg-surface">
            {awaiting.map((e) => (
              <li key={e.slug}>
                <Link
                  to={`/events/${e.slug}`}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-4 py-2.5 hover:bg-surface-2"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold break-words">{e.name}</span>
                    <span className="text-sm text-muted">
                      {e.status === 'upcoming' ? 'Starts' : 'Held'}{' '}
                      {formatDateRange(e.startDate, e.endDate)}
                    </span>
                  </span>
                  <StatusChip status={e.status} isNext={e.isNext} wording="long" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <DataDisclaimer />
    </div>
  );
}
