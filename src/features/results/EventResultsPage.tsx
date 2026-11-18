import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { EventResults, StatItem } from '@/api/types';
import { useEvent, useEventPhotos, useEventResults, type EventWithStatus } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ArrowLeft, ClipboardIcon } from '@/components/icons';
import { KpiGrid, MoreNumbers } from '@/components/report/KpiGrid';
import { splitKpis } from '@/lib/kpis';
import { TrendsPanel } from '@/components/report/TrendsPanel';
import { AnalysisCharts } from '@/components/report/AnalysisCharts';
import { OrganizerNotes } from '@/components/report/OrganizerNotes';
import { PhotoGallery } from '@/components/report/PhotoGallery';
import { EventPhotoGallery } from '@/components/report/EventPhotoGallery';
import { photosDescription } from '@/lib/macaulay';
import { DownloadPanel } from '@/components/data/DownloadPanel';
import { DailyFigures } from '@/components/report/DailyFigures';
import { OutputVisuals } from '@/components/report/OutputVisuals';
import { DistrictRankings } from '@/components/report/DistrictRankings';
import { ResultsCardDownload } from '@/components/report/ResultsCardDownload';
import { formatNumber } from '@/lib/format';
import { NotFoundContent } from '@/features/not-found/NotFoundContent';
import { Congratulations } from '@/features/event-detail/sections/Congratulations';
import { GeoCoverage } from './GeoCoverage';
import { SpeciesResults } from './SpeciesResults';
import { ResultsDataTable } from './ResultsDataTable';
import { DataDisclaimer } from '@/components/ui/Disclaimers';
import { Glossary } from '@/components/ui/Glossary';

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

const NOT_IN_OUTPUTS = 'Not included in this count’s outputs.';

/** BCI's broad regions (e.g. "Himalaya", "South"), as summarised in the outputs. */
function BroadRegions({ results }: { results: EventResults }) {
  const rows = results.broadRegions ?? [];
  if (rows.length === 0) return null;
  return (
    <div className="mt-8">
      <h3 className="mb-3 font-display text-xl">By broad region</h3>
      <div className="overflow-x-auto border-2 border-line">
        <table className="w-full text-sm tabular">
          <caption className="sr-only">Figures by broad region</caption>
          <thead className="bg-surface-2 text-left text-xs uppercase max-sm:text-[0.65rem]">
            <tr>
              <th scope="col" className="px-2 py-2 sm:px-3">
                Region
              </th>
              <th scope="col" className="px-2 py-2 text-right sm:px-3">
                Checklists
              </th>
              <th scope="col" className="px-2 py-2 text-right sm:px-3">
                Species
              </th>
              <th scope="col" className="px-2 py-2 text-right sm:px-3">
                eBirders
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-hairline bg-surface">
                <th
                  scope="row"
                  className="px-2 py-1.5 text-left font-medium [overflow-wrap:anywhere] sm:px-3"
                >
                  {r.name}
                </th>
                <td className="px-2 py-1.5 text-right sm:px-3">{formatNumber(r.checklists)}</td>
                <td className="px-2 py-1.5 text-right sm:px-3">{formatNumber(r.species)}</td>
                <td className="px-2 py-1.5 text-right sm:px-3">{formatNumber(r.eBirders)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** The report's main highlights, in this order. */
const HIGHLIGHTS: StatItem['key'][] = ['eBirders', 'checklists', 'species', 'locations'];

function ResultsBody({ event, results }: { event: EventWithStatus; results: EventResults }) {
  const { data: photos } = useEventPhotos(event.slug);
  const hasData = results.kpis.some((k) => k.value !== null);
  const hasRankings = (results.districts ?? []).some((d) => (d.checklists ?? 0) > 0);
  // The main highlights up top; every other figure in "More numbers" lower down.
  const { rest } = splitKpis(results.kpis, HIGHLIGHTS);
  return (
    <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-12">
        <div className="space-y-12">
          <h2 className="sr-only">Results visualisation</h2>
          <Block id="kpis" title="Highlights">
            {hasData ? (
              <>
                <KpiGrid
                  kpis={results.kpis}
                  previous={results.previousYear}
                  primary={HIGHLIGHTS}
                  showRest={false}
                />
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
          {results.daily.length > 1 && (
            <Block id="days" title="Day by day">
              <DailyFigures days={results.daily} />
            </Block>
          )}
          <Block id="trends" title="eBirding over the years">
            <div className="space-y-10">
              <TrendsPanel history={results.history} year={event.year} />
              <AnalysisCharts
                slug={event.slug}
                history={results.history}
                year={event.year}
                hasSpeciesTrend={results.hasSpeciesTrend}
              />
            </div>
          </Block>
          <Block id="coverage" title="Geographic coverage">
            {results.regions.length > 0 ? (
              <GeoCoverage event={event} results={results} />
            ) : (
              <p className="text-sm text-muted">{NOT_IN_OUTPUTS}</p>
            )}
            <BroadRegions results={results} />
            <div className="mt-8">
              <OutputVisuals
                assets={results.assets}
                section="where"
                title="Maps from the analysis"
              />
            </div>
          </Block>
          {hasRankings && (
            <Block id="district-rankings" title="District rankings">
              <DistrictRankings districts={results.districts!} />
            </Block>
          )}
          <Block id="species-highlights" title="Species highlights">
            {results.topSpecies.length > 0 ? (
              <SpeciesResults
                results={results}
                stateCode={event.scope.stateCode}
                stateName={event.scope.stateName}
              />
            ) : (
              <p className="text-sm text-muted">{NOT_IN_OUTPUTS}</p>
            )}
          </Block>
          {/* For state counts the districts are the regions, so District rankings
              (above) already lists every figure: no second, identical table. */}
          {!(results.regionLevel === 'district' && hasRankings) && (
            <Block
              id="data-table"
              title={results.campuses.length > 0 ? 'Campus table' : 'Data table'}
              description={results.campuses.length > 0 ? 'Every participating campus.' : undefined}
            >
              {results.regions.length > 0 || results.campuses.length > 0 ? (
                <ResultsDataTable results={results} />
              ) : (
                <p className="text-sm text-muted">{NOT_IN_OUTPUTS}</p>
              )}
            </Block>
          )}
          {hasData && rest.length > 0 && (
            <Block
              id="more-numbers"
              title="More numbers"
              description="Other figures from this edition’s outputs."
            >
              <MoreNumbers kpis={rest} />
            </Block>
          )}
        </div>

        {photos && photos.length > 0 && (
          <Block
            id="photos"
            title="Photos from the count"
            description={photosDescription(photos, event.shortName ?? event.name)}
          >
            <EventPhotoGallery photos={photos} eventName={event.shortName ?? event.name} />
          </Block>
        )}

        {results.gallery.length > 0 && (
          <Block id="gallery" title="Photo gallery" description="Most rated photos from the event.">
            <PhotoGallery photos={results.gallery} />
          </Block>
        )}

        <Block
          id="download"
          title="Download data"
          description="A shareable results card, and this edition’s output files from the analysis pipeline."
        >
          <div className="mb-8">
            <h3 className="mb-3 font-display text-lg">Results card</h3>
            <ResultsCardDownload event={event} results={results} />
          </div>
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
  usePageTitle(event.data ? `${event.data.name} report` : 'Event report');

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
          { label: 'Event report' },
        ]}
      />
      <header>
        <Link
          to={`/events/${e.slug}`}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
        >
          <ArrowLeft className="size-4" /> Back to event
        </Link>
        {/* The event's name leads; "Event report" labels the page. */}
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.75rem)] break-words !leading-[0.95]">
          {e.name}
        </h1>
        <p className="mt-2 text-lg font-semibold">Event report</p>
        <div>
          <Congratulations event={e} namesHref={`/events/${e.slug}#participants`} />
        </div>
      </header>
      {results.isPending ? (
        <PageSkeleton label="Loading results" />
      ) : results.isError ? (
        <ErrorState onRetry={() => results.refetch()} retrying={results.isRefetching} />
      ) : !results.data ? (
        e.subEvents?.length ? (
          <EmptyState title="Each count has its own results">
            {e.name} has no combined results.{' '}
            {e.subEvents.map((s, i) => (
              <span key={s.slug}>
                {i > 0 && ' · '}
                <Link to={`/events/${s.slug}/results`} className="font-semibold underline">
                  {s.name} results
                </Link>
              </span>
            ))}
          </EmptyState>
        ) : (
          <EmptyState title="No results">
            The outputs don’t include results for this event.
          </EmptyState>
        )
      ) : (
        <ResultsBody event={e} results={results.data} />
      )}
      <Glossary />
      <DataDisclaimer />
    </div>
  );
}
