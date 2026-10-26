import { useEffect, useMemo, useRef, useState } from 'react';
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
import { Pagination } from '@/components/ui/Pagination';
import { Lightbox, type LightboxPhoto } from '@/components/report/Lightbox';
import { photoCredit, withSpeciesPhotos } from '@/content/speciesPhotos';
import { pageCount, parsePage } from '@/lib/pagination';
import { speciesLinks } from '@/lib/externalLinks';

import {
  parseSpeciesSort,
  sortSpecies,
  SPECIES_SORT_OPTIONS,
  isClassificationSort,
  statusBadge,
} from '@/lib/speciesSort';

/** Series shown when nothing is searched: the latest Great Backyard Bird Count. */
const DEFAULT_SERIES = 'gbbc';

/** Species shown per page; only the current page's thumbnails are rendered. */
export const SPECIES_PER_PAGE = 50;
const TILE_ASPECT = 'aspect-[3/2]'; // matches the 480x320 / 960x640 photos

/**
 * Species explorer: every species in the catalogue plus the local photo
 * library, searchable, 50 per page. Tiles use the small thumbnail; opening one
 * loads the larger photo in a lightbox.
 */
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
  const catalogue = useMemo(() => (data ? withSpeciesPhotos(data) : undefined), [data]);
  const gridTop = useRef<HTMLParagraphElement>(null);
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const { data: events } = useEvents();

  // Keep ?q= in sync so searches can be shared (and global search can link here).
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debounced.trim()) next.set('q', debounced.trim());
    else next.delete('q');
    // A new search starts again from page 1.
    if ((next.get('q') ?? '') !== (params.get('q') ?? '')) next.delete('page');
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

  // With no search, show the latest Great Backyard Bird Count's species.
  const defaultEvent = useMemo(
    () =>
      [...(events ?? [])]
        .filter((e) => e.seriesId === DEFAULT_SERIES && e.hasResults !== false)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))[0],
    [events],
  );
  const searching = debounced.trim() !== '';

  const species = useMemo(() => {
    const eventSlugs = new Set(
      searching ? matchedEvents.map((e) => e.slug) : defaultEvent ? [defaultEvent.slug] : [],
    );
    const hits = (catalogue ?? []).filter((s) =>
      searching
        ? matchesQuery(debounced, s.commonName, s.scientificName) ||
          (s.eventSlugs ?? []).some((slug) => eventSlugs.has(slug))
        : // Until the events load, nothing is filtered rather than everything hidden.
          !defaultEvent || (s.eventSlugs ?? []).includes(defaultEvent.slug),
    );
    return sortSpecies(hits, sort);
  }, [catalogue, debounced, sort, matchedEvents, searching, defaultEvent]);

  const pages = pageCount(species.length, SPECIES_PER_PAGE);
  const page = parsePage(params.get('page'), pages);
  const start = (page - 1) * SPECIES_PER_PAGE;
  const shown = species.slice(start, start + SPECIES_PER_PAGE);
  // Photos on this page, for the lightbox (species without a photo are skipped).
  const withPhoto = shown.filter((s) => s.image?.src);
  const photos: LightboxPhoto[] = withPhoto.map((s) => ({
    speciesName: s.commonName,
    image: s.image!,
    credit: photoCredit(s.image?.credit),
    links: speciesLinks(s),
  }));

  const goToPage = (next: number) => {
    // Jump (not smooth-scroll) to the grid top before the new page renders, so
    // only its first rows count as near the viewport and start loading.
    gridTop.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    const nextParams = new URLSearchParams(params);
    if (next <= 1) nextParams.delete('page');
    else nextParams.set('page', String(next));
    setParams(nextParams);
    setOpenPhoto(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Species' }]} />
      <div className="relative">
        <SectionHeading
          level={1}
          size="lg"
          title="Species"
          description="Birds recorded across BCI counts. Select a photo for a closer look."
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
            next.delete('page');
            setParams(next, { replace: true });
          }}
        />
      </div>

      <p ref={gridTop} role="status" aria-live="polite" className="scroll-mt-4 text-sm text-muted">
        {isPending
          ? 'Loading species…'
          : `${species.length.toLocaleString('en-IN')} species${
              !searching && defaultEvent
                ? ` recorded at ${defaultEvent.shortName ?? defaultEvent.name}`
                : ''
            }${
              pages > 1
                ? ` · showing ${start + 1}–${start + shown.length} (page ${page} of ${pages})`
                : ''
            }${
              matchedEvents.length
                ? ` · including species recorded at ${matchedEvents
                    .slice(0, 3)
                    .map((e) => e.shortName ?? e.name)
                    .join(', ')}${matchedEvents.length > 3 ? ' and more' : ''}`
                : ''
            }${!searching && defaultEvent ? ' · search to see other events and species' : ''}`}
      </p>
      {isClassificationSort(sort) && (
        <p className="-mt-6 text-xs text-muted">
          IUCN category, SoIB 2023 priority, endemism and migratory status as listed for India in
          the State of India’s Birds reference sheet. Species not on the India checklist show
          “Classification unavailable”.
        </p>
      )}

      {isError ? (
        <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
      ) : isPending ? (
        <LoadingRegion
          label="Loading species"
          className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <SpeciesTileSkeleton key={i} imageAspect={TILE_ASPECT} />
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
        <>
          <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {shown.map((s) => {
              const photoIndex = withPhoto.indexOf(s);
              return (
                <li key={s.code}>
                  <SpeciesTile
                    species={s}
                    badge={statusBadge(s, sort)}
                    imageAspect={TILE_ASPECT}
                    loadWhenNear
                    credit={s.image?.src ? photoCredit(s.image.credit) : undefined}
                    onOpen={photoIndex >= 0 ? () => setOpenPhoto(photoIndex) : undefined}
                  />
                </li>
              );
            })}
          </ul>
          <Pagination
            label="Species pages"
            page={page}
            pages={pages}
            onChange={goToPage}
            className="pt-2"
          />
          <Lightbox photos={photos} index={openPhoto} onChange={setOpenPhoto} />
        </>
      )}
    </div>
  );
}
