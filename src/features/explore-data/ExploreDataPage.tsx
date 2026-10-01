import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatDateRange } from '@/lib/format';
import { DATA_STAGE_LABEL } from '@/lib/eventPresentation';
import { useEvents, useEventResults } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Select } from '@/components/ui/Select';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { DownloadPanel } from '@/components/data/DownloadPanel';
import { ArrowRight, ChecklistIcon, ClipboardIcon, GlobeIcon } from '@/components/icons';
import { PaperScrap } from '@/components/collage/PaperScrap';

const SOURCES = [
  {
    icon: GlobeIcon,
    title: 'eBird',
    body: 'Checklists, species and participant counts come from eBird, where every participant uploads their lists.',
  },
  {
    icon: ChecklistIcon,
    title: 'EPE database',
    body: 'The event catalogue, reviewed final figures and regional breakdowns are kept in EPE’s internal database.',
  },
  {
    icon: ClipboardIcon,
    title: 'Coordinator sheets',
    body: 'Registered campuses, walk locations and organiser notes are collected in Google Sheets by coordinators.',
  },
];

const STAGES = [
  { stage: 'live', text: 'While a count is on, numbers update from eBird every few hours.' },
  {
    stage: 'preliminary',
    text: 'Within days of the count, a first summary. Figures can still change.',
  },
  { stage: 'final', text: 'Weeks later, reviewed results with regional and species detail.' },
] as const;

/** Data download hub: pick any event and download its summary, timeline or raw data. */
export default function ExploreDataPage() {
  usePageTitle('Explore data');
  const [params, setParams] = useSearchParams();
  const { data: events, isPending, isError, refetch, isRefetching } = useEvents();
  const options = useMemo(
    () => [...(events ?? [])].sort((a, b) => b.startDate.localeCompare(a.startDate)),
    [events],
  );
  const requested = params.get('event');
  const selected =
    options.find((e) => e.slug === requested) ??
    options.find((e) => e.dataStage === 'final') ??
    options.find((e) => e.dataStage !== 'none') ??
    options[0];
  const results = useEventResults(selected?.slug, Boolean(selected));

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Explore data' }]} />
      <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <SectionHeading
          level={1}
          size="lg"
          title="Explore the data"
          description="Download figures for any count. Files are generated in your browser from the same data you see on the site."
        />
        <PaperScrap className="hidden w-56 lg:block" rotate={3}>
          Open data for open skies
        </PaperScrap>
      </div>

      <section
        aria-labelledby="download-title"
        className="border-2 border-line bg-surface p-5 shadow-brut sm:p-6"
      >
        <h2 id="download-title" className="mb-4 font-display text-2xl">
          Download by event
        </h2>
        {isError ? (
          <ErrorState compact onRetry={() => refetch()} retrying={isRefetching} />
        ) : isPending || !selected ? (
          <LoadingRegion label="Loading events">
            <Skeleton className="h-40 w-full" />
          </LoadingRegion>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end gap-4">
              <Select
                label="Event"
                className="w-full max-w-md"
                value={selected.slug}
                options={options.map((e) => ({
                  value: e.slug,
                  label: `${e.shortName ?? e.name} · ${DATA_STAGE_LABEL[e.dataStage]}`,
                }))}
                onChange={(slug) => setParams({ event: slug }, { replace: true })}
              />
              <Link
                to={`/events/${selected.slug}/results`}
                className="inline-flex h-11 items-center gap-1.5 text-sm font-semibold hover:underline"
              >
                View results page <ArrowRight className="size-4" />
              </Link>
            </div>
            <p className="text-sm text-muted">
              {formatDateRange(selected.startDate, selected.endDate)} ·{' '}
              {DATA_STAGE_LABEL[selected.dataStage]}
            </p>
            {results.isPending ? (
              <Skeleton className="h-28 w-full" />
            ) : results.isError ? (
              <ErrorState
                compact
                onRetry={() => results.refetch()}
                retrying={results.isRefetching}
              />
            ) : (
              <DownloadPanel event={selected} results={results.data} />
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="sources-title">
        <SectionHeading
          id="sources-title"
          title="Where the numbers come from"
          sparks
          className="mb-5"
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {SOURCES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="border-2 border-hairline bg-surface p-5">
              <Icon className="mb-3 size-7" />
              <p className="font-display text-xl">{title}</p>
              <p className="mt-1 text-sm text-muted">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="stages-title">
        <SectionHeading id="stages-title" title="How results mature" sparks className="mb-5" />
        <ol className="grid gap-4 md:grid-cols-3">
          {STAGES.map((s, i) => (
            <li key={s.stage} className="border-2 border-line bg-surface p-5">
              <p className="font-display text-4xl text-muted">0{i + 1}</p>
              <p className="mt-1 font-display text-xl">{DATA_STAGE_LABEL[s.stage]}</p>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted">
          Each number on this site carries its source and the date it was last updated. Exports
          include both, so you can always tell where a figure came from.
        </p>
      </section>
    </div>
  );
}
