import type { EventWithStatus } from '@/hooks/queries';
import { useToday } from '@/hooks/queries';
import { countdownLabel, daysBetween } from '@/lib/dates';
import { formatDateRange, formatTimestampDate } from '@/lib/format';
import { DATA_STAGE_LABEL } from '@/lib/eventPresentation';
import { KpiGrid } from '@/components/report/KpiGrid';
import { ResultsCardDownload } from '@/components/report/ResultsCardDownload';
import { Skeleton } from '@/components/ui/Skeleton';
import { HandNote } from '@/components/collage/HandNote';
import { Section, WithResults, type ResultsQuery } from './Section';

export function CountAtAGlance({ event, query }: { event: EventWithStatus; query: ResultsQuery }) {
  const today = useToday();
  return (
    <Section id="glance" title="The count at a glance">
      {event.dataStage === 'none' && event.status === 'upcoming' ? (
        <div className="flex flex-wrap items-end gap-6 border-2 border-dashed border-line p-6">
          <div>
            <p className="font-display text-5xl">
              {countdownLabel(daysBetween(today, event.startDate))}
            </p>
            <p className="mt-2 text-muted">
              {formatDateRange(event.startDate, event.endDate)}. Live numbers will appear here once
              the count begins.
            </p>
          </div>
          <HandNote rotate={-6} className="text-xl">
            {'get your\nbinoculars ready!'}
          </HandNote>
        </div>
      ) : (
        <WithResults query={query} skeleton={<Skeleton className="h-36 w-full" />}>
          {(results) => (
            <div className="space-y-3">
              <KpiGrid kpis={results.kpis} previous={results.previousYear} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  {DATA_STAGE_LABEL[results.dataStage]}
                  {results.asOf && <> · Updated {formatTimestampDate(results.asOf)}</>}
                  {results.caveat && <> · {results.caveat}</>}
                </p>
                <ResultsCardDownload event={event} results={results} preview={false} />
              </div>
            </div>
          )}
        </WithResults>
      )}
    </Section>
  );
}
