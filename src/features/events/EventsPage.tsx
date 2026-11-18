import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { cn } from '@/lib/cn';
import {
  DEFAULT_FILTERS,
  filterEvents,
  parseFilters,
  serializeFilters,
  type EventFilterState,
} from '@/lib/eventFilters';
import type { EventStatus } from '@/lib/status';
import { useEvents, type EventWithStatus } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EventListItem } from '@/components/events/EventListItem';
import { EventCard } from '@/components/events/EventCard';
import { EventFiltersBar } from './EventFiltersBar';
import { EventCalendar } from './EventCalendar';
import { DataDisclaimer } from '@/components/ui/Disclaimers';

const GROUPS: { status: EventStatus; title: string }[] = [
  { status: 'ongoing', title: 'Happening now' },
  { status: 'upcoming', title: 'Coming up' },
  { status: 'past', title: 'Completed' },
];

function ViewToggle({
  view,
  onChange,
}: {
  view: EventFilterState['view'];
  onChange: (v: EventFilterState['view']) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Layout"
      className="flex border-2 border-line text-xs font-bold uppercase"
    >
      {(['list', 'grid', 'calendar'] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          onClick={() => onChange(v)}
          className={cn(
            'px-3 py-1.5 [&+&]:border-l-2 [&+&]:border-line',
            view === v ? 'bg-ink text-bg' : 'bg-surface',
          )}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

export default function EventsPage() {
  usePageTitle('Events');
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const { data: events, isPending, isError, refetch, isRefetching } = useEvents();

  const update = useCallback(
    (next: Partial<EventFilterState>) =>
      setParams(serializeFilters({ ...filters, ...next }), { replace: true }),
    [filters, setParams],
  );
  const clear = () =>
    setParams(serializeFilters({ ...DEFAULT_FILTERS, view: filters.view }), { replace: true });

  const results = useMemo(() => (events ? filterEvents(events, filters) : []), [events, filters]);
  const names = useMemo(() => new Map((events ?? []).map((e) => [e.slug, e.name])), [events]);
  const grouped = GROUPS.map((g) => ({
    ...g,
    items: results.filter((e) => e.status === g.status),
  })).filter((g) => g.items.length > 0);

  const renderItems = (items: EventWithStatus[]) =>
    filters.view === 'grid' ? (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((e) => (
          <EventCard key={e.slug} event={e} />
        ))}
      </div>
    ) : (
      <ul className="space-y-3">
        {items.map((e) => (
          <li key={e.slug}>
            <EventListItem
              event={e}
              parentName={e.parentSlug ? names.get(e.parentSlug) : undefined}
            />
          </li>
        ))}
      </ul>
    );

  return (
    <div className="mx-auto max-w-6xl">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Events' }]} className="mb-4" />
      <div className="mb-8">
        <SectionHeading
          level={1}
          size="lg"
          title="Bird counts around the year"
          description="Explore bird counting events arranged by date, with ongoing and upcoming events highlighted."
        />
      </div>

      <EventFiltersBar filters={filters} onChange={update} onClear={clear} />

      <div className="mt-8 mb-4 flex items-center justify-between gap-4">
        <p role="status" aria-live="polite" className="text-sm text-muted">
          {isPending
            ? 'Loading events…'
            : `${results.length} ${results.length === 1 ? 'event' : 'events'}`}
        </p>
        <ViewToggle view={filters.view} onChange={(view) => update({ view })} />
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
      ) : isPending ? (
        <LoadingRegion label="Loading events" className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </LoadingRegion>
      ) : results.length === 0 ? (
        <EmptyState
          title="Hmm… nothing here yet."
          action={
            <Button variant="primary" size="sm" onClick={clear}>
              Clear filters
            </Button>
          }
        >
          Try another event, month or type of count.
        </EmptyState>
      ) : filters.view === 'calendar' ? (
        <EventCalendar events={results} />
      ) : (
        <div className="space-y-10">
          {grouped.map((g) => (
            <section key={g.status} aria-labelledby={`group-${g.status}`}>
              <h2
                id={`group-${g.status}`}
                className="mb-4 flex items-center gap-3 font-display text-2xl"
              >
                {g.title}
                <span className="font-sans text-sm font-semibold text-muted normal-case">
                  ({g.items.length})
                </span>
              </h2>
              {renderItems(g.items)}
            </section>
          ))}
        </div>
      )}
      <DataDisclaimer />
    </div>
  );
}
