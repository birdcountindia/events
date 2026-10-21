import { Link } from 'react-router-dom';
import type { BCIEvent } from '@/api/types';
import { formatDateRange } from '@/lib/format';
import { useEvents } from '@/hooks/queries';
import { ArrowRight, LayersIcon } from '@/components/icons';
import { StatusChip } from '@/components/events/StatusChip';
import { Skeleton } from '@/components/ui/Skeleton';
import { Section } from './Section';

/**
 * Parent events: pick a sub-event, in date order. The cumulative-results link
 * appears only when the parent has a results record of its own.
 */
export function SubEventsSection({ event }: { event: BCIEvent }) {
  const { data: events, isPending } = useEvents();
  const start = (slug: string) => events?.find((e) => e.slug === slug)?.startDate ?? '';
  const subs = [...(event.subEvents ?? [])].sort((a, b) =>
    start(a.slug).localeCompare(start(b.slug)),
  );

  return (
    <Section
      id="sub-events"
      title="Select a sub-event"
      description="Each festival count has its own results."
    >
      {subs.length === 0 ? (
        <p className="text-sm text-muted">No sub-events are listed for this count.</p>
      ) : (
        <ul className="space-y-3">
          {subs.map((sub) => {
            const full = events?.find((e) => e.slug === sub.slug);
            return (
              <li key={sub.slug}>
                <Link
                  to={`/events/${sub.slug}`}
                  className="group flex flex-wrap items-center justify-between gap-3 border-2 border-line bg-surface px-5 py-4 shadow-brut-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-brut"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-2xl">{sub.name}</span>
                    {isPending ? (
                      <Skeleton className="mt-1 h-4 w-40" />
                    ) : (
                      full && (
                        <span className="text-sm text-muted">
                          {formatDateRange(full.startDate, full.endDate)}
                        </span>
                      )
                    )}
                  </span>
                  <span className="flex items-center gap-3">
                    {full && <StatusChip status={full.status} wording="long" />}
                    <span className="flex items-center gap-1.5 text-base font-bold">
                      {sub.month}
                      <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {event.hasResults !== false && (
        <Link
          to={`/events/${event.slug}/results`}
          className="group mt-6 flex flex-wrap items-center justify-between gap-3 border-2 border-line bg-panel px-5 py-5 text-panel-ink shadow-brut transition-transform hover:-translate-y-0.5"
        >
          <span className="flex items-center gap-3">
            <LayersIcon className="size-7" />
            <span>
              <span className="block font-display text-2xl">{event.name}</span>
              <span className="text-sm text-panel-muted">
                Cumulative results · All {subs.length} events
              </span>
            </span>
          </span>
          <span className="flex items-center gap-1.5 font-bold">
            View <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      )}
    </Section>
  );
}
