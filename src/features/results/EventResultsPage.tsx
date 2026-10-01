import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { EventResults } from '@/api/types';
import { useEvent, useEventResults, type EventWithStatus } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ArrowLeft, ClipboardIcon } from '@/components/icons';
import { KpiGrid } from '@/components/report/KpiGrid';
import { TrendsPanel } from '@/components/report/TrendsPanel';
import { OrganizerNotes } from '@/components/report/OrganizerNotes';
import { PhotoGallery } from '@/components/report/PhotoGallery';
import { DownloadPanel } from '@/components/data/DownloadPanel';
import { NotFoundContent } from '@/features/not-found/NotFoundContent';
import { StatusBanner } from './StatusBanner';
import { GeoCoverage } from './GeoCoverage';
import { SpeciesResults } from './SpeciesResults';
import { ResultsDataTable } from './ResultsDataTable';

function Block({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <SectionHeading
        id={`${id}-title`}
        title={title}
        description={description}
        size="sm"
        sparks
        className="mb-4"
      />
      {children}
    </section>
  );
}

const COMING_SOON = 'Detailed reporting coming soon.';

function ResultsBody({ event, results }: { event: EventWithStatus; results: EventResults }) {
  const hasData = results.kpis.some((k) => k.value !== null);
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-12">
        <div className="space-y-12">
          <h2 className="sr-only">Results visualisation</h2>
          <Block id="kpis" title="Key numbers">
            {hasData ? (
              <>
                <KpiGrid kpis={results.kpis} previous={results.previousYear} />
                {results.caveat && <p className="mt-2 text-xs text-muted">{results.caveat}</p>}
              </>
            ) : (
              <EmptyState compact title="No numbers yet">
                {event.status === 'upcoming'
                  ? 'The count hasn’t started yet.'
                  : 'Results are being compiled.'}
              </EmptyState>
            )}
          </Block>
          <Block id="trends" title="Year-wise comparison & trends">
            <TrendsPanel history={results.history} year={event.year} />
          </Block>
          <Block id="coverage" title="Geographic coverage">
            {results.regions.length > 0 ? (
              <GeoCoverage event={event} results={results} />
            ) : (
              <p className="text-sm text-muted">
                {hasData ? COMING_SOON : 'No regional data yet.'}
              </p>
            )}
          </Block>
          <Block id="species-highlights" title="Species highlights">
            {results.topSpecies.length > 0 ? (
              <SpeciesResults results={results} />
            ) : (
              <p className="text-sm text-muted">
                {hasData ? COMING_SOON : 'Species will appear once checklists arrive.'}
              </p>
            )}
          </Block>
          <Block
            id="data-table"
            title={results.campuses.length > 0 ? 'Campus table' : 'Data table'}
            description={
              results.campuses.length > 0
                ? 'Every participating campus. Rows marked “Pending” are still being added.'
                : undefined
            }
          >
            {results.regions.length > 0 || results.campuses.length > 0 ? (
              <ResultsDataTable results={results} />
            ) : (
              <p className="text-sm text-muted">{COMING_SOON}</p>
            )}
          </Block>
        </div>

        <Block id="gallery" title="Photo gallery" description="Most rated photos from the event.">
          <PhotoGallery photos={results.gallery} />
        </Block>

        <Block id="download" title="Download data">
          <DownloadPanel event={event} results={results} />
        </Block>
      </div>

      {/* Organizer notes column (sticky on wide screens). */}
      <aside aria-labelledby="notes-title" className="xl:sticky xl:top-6 xl:self-start">
        <h2 id="notes-title" className="mb-4 flex items-center gap-2 font-display text-xl">
          <ClipboardIcon className="size-5" /> Organizer notes / summary
        </h2>
        <OrganizerNotes notes={results.notes} />
      </aside>
    </div>
  );
}

export default function EventResultsPage() {
  const { slug } = useParams();
  const event = useEvent(slug);
  const results = useEventResults(slug);
  usePageTitle(event.data ? `${event.data.name} results` : 'Results');

  if (event.isPending) return <PageSkeleton label="Loading results" />;
  if (event.isError)
    return <ErrorState onRetry={() => event.refetch()} retrying={event.isRefetching} />;
  if (!event.data) {
    return (
      <NotFoundContent
        title="We couldn’t find those results"
        message={`There’s no event called “${slug}”.`}
      />
    );
  }
  const e = event.data;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Events', to: '/events' },
          { label: e.shortName ?? e.name, to: `/events/${e.slug}` },
          { label: 'Results' },
        ]}
      />
      <header>
        <Link
          to={`/events/${e.slug}`}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
        >
          <ArrowLeft className="size-4" /> Back to event
        </Link>
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.75rem)] !leading-[0.95]">
          Event results
        </h1>
        <p className="mt-2 text-lg font-semibold break-words">{e.name}</p>
      </header>
      <StatusBanner
        stage={results.data?.dataStage ?? e.dataStage}
        status={e.status}
        asOf={results.data?.asOf ?? e.lastUpdated}
        startDate={e.startDate}
        endDate={e.endDate}
      />
      {results.isPending ? (
        <PageSkeleton label="Loading results" />
      ) : results.isError ? (
        <ErrorState onRetry={() => results.refetch()} retrying={results.isRefetching} />
      ) : !results.data ? (
        <EmptyState title="No results yet">
          Results for this event haven’t been published.
        </EmptyState>
      ) : (
        <ResultsBody event={e} results={results.data} />
      )}
    </div>
  );
}
