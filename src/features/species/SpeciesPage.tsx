import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { matchesQuery } from '@/api/client';
import { useEvents, useSpecies } from '@/hooks/queries';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { LoadingRegion } from '@/components/ui/Skeleton';
import { SpeciesTile, SpeciesTileSkeleton } from '@/components/species/SpeciesTile';
import { HandNote } from '@/components/collage/HandNote';

import {
  parseSpeciesSort,
  sortSpecies,
  SPECIES_SORT_OPTIONS,
  statusBadge,
} from '@/lib/speciesSort';

/** Species explorer: every species in the catalogue, searchable, with photo tiles. */
export default function SpeciesPage() {
  usePageTitle('Species');
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const debounced = useDebouncedValue(query, 200);
  // Follow external URL changes (e.g. a global-search jump while on this page).
  const urlQ = params.get('q') ?? '';
  const [syncedQ, setSyncedQ] = useState(urlQ);
  if (urlQ !== syncedQ) {
    setSyncedQ(urlQ);
    if (urlQ !== debounced.trim()) setQuery(urlQ);
  }
  const sort = parseSpeciesSort(params.get('sort'));
  const { data, isPending, isError, refetch, isRefetching } = useSpecies();
  const { data: events } = useEvents();

  // Keep ?q= in sync so searches can be shared (and global search can link here).
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debounced.trim()) next.set('q', debounced.trim());
    else next.delete('q');
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [debounced, params, setParams]);

  // Events whose name matches the search: their species are included too.
  const matchedEvents = useMemo(
    () =>
      debounced.trim()
        ? (events ?? []).filter((e) => matchesQuery(debounced, e.name, e.shortName))
        : [],
    [events, debounced],
  );

  const species = useMemo(() => {
    const eventSlugs = new Set(matchedEvents.map((e) => e.slug));
    const hits = (data ?? []).filter(
      (s) =>
        matchesQuery(debounced, s.commonName, s.scientificName) ||
        (s.eventSlugs ?? []).some((slug) => eventSlugs.has(slug)),
    );
    return sortSpecies(hits, sort);
  }, [data, debounced, sort, matchedEvents]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Species' }]} />
      <div className="relative">
        <SectionHeading
          level={1}
          size="lg"
          title="Species"
          description="Birds recorded across BCI counts, with the number of checklists that reported each one."
        />
        <HandNote
          className="absolute top-0 right-0 hidden text-xl xl:flex"
          arrow="down-left"
          arrowPlacement="below"
        >
          {'how many have\nyou seen?'}
        </HandNote>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <SearchInput
          label="Search species"
          placeholder="Search by species or event name (e.g. Onam, GBBC)…"
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          className="min-w-0 flex-1 basis-72"
        />
        <Select
          label="Sort by"
          className="w-52"
          value={sort}
          options={SPECIES_SORT_OPTIONS}
          onChange={(v) => {
            const next = new URLSearchParams(params);
            if (v === 'reported') next.delete('sort');
            else next.set('sort', v);
            setParams(next, { replace: true });
          }}
        />
      </div>

      <p role="status" aria-live="polite" className="text-sm text-muted">
        {isPending
          ? 'Loading species…'
          : `${species.length} species${
              matchedEvents.length
                ? ` · including species recorded at ${matchedEvents
                    .slice(0, 3)
                    .map((e) => e.shortName ?? e.name)
                    .join(', ')}${matchedEvents.length > 3 ? ' and more' : ''}`
                : ''
            }`}
      </p>

      {isError ? (
        <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
      ) : isPending ? (
        <LoadingRegion
          label="Loading species"
          className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <SpeciesTileSkeleton key={i} />
          ))}
        </LoadingRegion>
      ) : species.length === 0 ? (
        <EmptyState
          title="No birds found"
          action={
            <Button variant="primary" size="sm" onClick={() => setQuery('')}>
              Show all species
            </Button>
          }
        >
          Try a different spelling, a scientific name, or an event name such as “Onam”.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {species.map((s, i) => (
            <li key={s.code}>
              <SpeciesTile
                species={s}
                rank={sort === 'reported' && !debounced ? i + 1 : undefined}
                badge={statusBadge(s, sort)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
