import { lazy, Suspense, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelectedRegion } from '@/hooks/useSelectedRegion';
import type { BCIEvent, Campus, EventResults, RegionStat } from '@/api/types';
import { stateName } from '@/api/reference/states';
import { formatNumber } from '@/lib/format';
import { Chip } from '@/components/ui/Chip';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatBlock, StatRow } from '@/components/ui/StatBlock';
import { EmptyState } from '@/components/ui/EmptyState';
import { ArrowRight, CampusIcon, PinIcon } from '@/components/icons';
import { Section, WithResults, type ResultsQuery } from './Section';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { ebirdRegionUrl } from '@/lib/externalLinks';
import { GeneratedMaps } from './CommonSections';

const RegionMap = lazy(() =>
  import('@/components/maps/RegionMap').then((m) => ({ default: m.RegionMap })),
);

function CampusList({ campuses, slug }: { campuses: Campus[]; slug: string }) {
  const sorted = [...campuses].sort((a, b) => (b.species ?? -1) - (a.species ?? -1));
  if (sorted.length === 0) {
    return <p className="text-sm text-muted">No campuses from this state have reported yet.</p>;
  }
  return (
    <div>
      <h4 className="mb-2 flex items-center gap-2 text-sm font-bold">
        <CampusIcon className="size-4" /> Participating campuses ({formatNumber(sorted.length)})
      </h4>
      <ul className="divide-y divide-hairline border-y border-hairline text-sm">
        {sorted.slice(0, 8).map((c) => (
          <li key={c.id} className="flex items-baseline justify-between gap-3 py-2">
            <span className="min-w-0 break-words">
              {c.name}
              {c.mostCommonSpecies && (
                <span className="block text-xs text-muted">Most common: {c.mostCommonSpecies}</span>
              )}
            </span>
            <span className="shrink-0 text-right tabular">
              <span className="font-semibold">{formatNumber(c.species, 'Pending')}</span>
              <span className="block text-xs text-muted">species</span>
            </span>
          </li>
        ))}
      </ul>
      {sorted.length > 8 && (
        <Link
          to={`/events/${slug}/results#data-table`}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
        >
          See all {formatNumber(sorted.length)} campuses <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

/** Campus counts without state figures: the campuses with the most species. */
function CampusLeaders({ campuses, slug }: { campuses: Campus[]; slug: string }) {
  const top = [...campuses].sort((a, b) => (b.species ?? -1) - (a.species ?? -1)).slice(0, 10);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        The outputs give figures per campus, not per state, so there’s no state map for this count.
      </p>
      <h3 className="flex items-center gap-2 font-display text-xl">
        <CampusIcon className="size-5" /> Campuses with the most species
      </h3>
      <ol className="divide-y divide-hairline border-y border-hairline text-sm">
        {top.map((c, i) => (
          <li key={c.id} className="grid grid-cols-[2rem_1fr_auto] items-baseline gap-3 py-2">
            <span className="text-muted tabular">{i + 1}</span>
            <span className="min-w-0 break-words">
              {c.name}
              {c.mostCommonSpecies && (
                <span className="block text-xs text-muted">Most common: {c.mostCommonSpecies}</span>
              )}
            </span>
            <span className="text-right tabular">
              <span className="font-semibold">{formatNumber(c.species, 'Not available')}</span>
              <span className="block text-xs text-muted">species</span>
            </span>
          </li>
        ))}
      </ol>
      <Link
        to={`/events/${slug}/results#data-table`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
      >
        All {formatNumber(campuses.length)} campuses <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

function SelectedStatePanel({
  region,
  results,
  slug,
}: {
  region: RegionStat;
  results: EventResults;
  slug: string;
}) {
  const ranked = [...results.regions].sort((a, b) => (b.checklists ?? 0) - (a.checklists ?? 0));
  const rank = ranked.findIndex((r) => r.id === region.id) + 1;
  const total = results.regions.reduce((acc, r) => acc + (r.checklists ?? 0), 0);
  const share =
    total && region.checklists ? Math.round((region.checklists / total) * 1000) / 10 : null;
  const campuses = results.campuses.filter((c) => c.stateCode === region.id);

  return (
    <div aria-live="polite" className="border-2 border-line bg-surface p-5 shadow-brut-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-display text-3xl">{region.name}</h3>
        <Chip tone="ongoing">Selected state</Chip>
      </div>
      {region.checklists ? (
        <>
          <StatRow className="mb-4">
            <StatBlock label="Checklists" value={region.checklists} size="lg" />
            <StatBlock label="Species" value={region.species} size="lg" />
            <StatBlock label="eBirders" value={region.eBirders} size="lg" />
          </StatRow>
          <p className="mb-5 text-sm text-muted">
            Ranked <strong className="text-ink">#{rank}</strong> of {ranked.length} by checklists
            {share !== null && <> · {share}% of all lists</>}
            {region.districtsCovered ? (
              <> · {formatNumber(region.districtsCovered)} districts covered</>
            ) : null}
          </p>
          {region.ebirdRegion && (
            <p className="-mt-2 mb-5 text-sm">
              <ExternalLink href={ebirdRegionUrl(region.ebirdRegion)}>
                {region.name} on eBird
              </ExternalLink>
            </p>
          )}
        </>
      ) : (
        <p className="mb-4 text-sm text-muted">
          No checklists were submitted from {region.name} for this count.
        </p>
      )}
      {results.campuses.length > 0 && <CampusList campuses={campuses} slug={slug} />}
    </div>
  );
}

/** National events: India map with state selection and a state info panel (wireframes 3–4). */
export function StateMapSection({ event, query }: { event: BCIEvent; query: ResultsQuery }) {
  return (
    <Section
      id="where"
      title="Where did people bird?"
      description="Checklists by state and union territory. Select a state to see its numbers."
    >
      <WithResults query={query} skeleton={<Skeleton className="aspect-[16/9] w-full" />}>
        {(results) => <StateMapBody event={event} results={results} />}
      </WithResults>
      <GeneratedMaps query={query} />
    </Section>
  );
}

function StateMapBody({ event, results }: { event: BCIEvent; results: EventResults }) {
  const { selectedId, unknownRequest, select } = useSelectedRegion(results.regions);
  const region = useMemo(
    () => results.regions.find((r) => r.id === selectedId),
    [results.regions, selectedId],
  );

  if (results.regions.length === 0 && results.campuses.length > 0) {
    return <CampusLeaders campuses={results.campuses} slug={event.slug} />;
  }

  if (results.regions.length === 0) {
    return (
      <EmptyState compact title="No map yet">
        {event.dataStage === 'none'
          ? 'State-wise participation will appear here once checklists start coming in.'
          : 'No regional breakdown has been published for this count.'}
      </EmptyState>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="relative">
        {region && (
          <p className="mb-3 inline-flex items-center gap-2 border-2 border-line bg-[var(--chip-ongoing)] px-3 py-1.5 text-sm font-semibold text-[var(--chip-ongoing-ink)]">
            <PinIcon className="size-4" /> Selected: {region.name}
          </p>
        )}
        <Suspense fallback={<Skeleton className="aspect-[9/10] w-full" />}>
          <RegionMap
            layerKey="states"
            regions={results.regions}
            label={`Map of India, checklists by state for ${event.name}`}
            selectedId={selectedId}
            onSelect={select}
          />
        </Suspense>
      </div>
      <div>
        {unknownRequest && (
          <p role="alert" className="mb-4 border-2 border-dashed border-coral-text p-3 text-sm">
            We couldn’t find “{stateName(unknownRequest, unknownRequest)}” in this count’s data, so
            we’re showing the busiest state instead.
          </p>
        )}
        {region && <SelectedStatePanel region={region} results={results} slug={event.slug} />}
      </div>
    </div>
  );
}
