import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { matchesQuery } from '@/api/client';
import { useEventResults, useEvents, useSpecies } from '@/hooks/queries';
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
import { photoSourceLabel, withSpeciesPhotos } from '@/content/speciesPhotos';
import { SpeciesInfoPanel } from '@/components/species/SpeciesInfoPanel';
import { DataDisclaimer, PhotoRights } from '@/components/ui/Disclaimers';
import { pageCount, parsePage } from '@/lib/pagination';

import {
  parseSpeciesSort,
  sortSpecies,
  SPECIES_SORT_OPTIONS,
  isClassificationSort,
  statusBadge,
  statusLogo,
} from '@/lib/speciesSort';

/** Series shown when nothing is searched: the latest Great Backyard Bird Count. */
const DEFAULT_SERIES = 'gbbc';

/** Species shown per page; only the current page's thumbnails are rendered. */
export const SPECIES_PER_PAGE = 50;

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
  const { data, isPending: speciesPending, isError, refetch, isRefetching } = useSpecies();
  const catalogue = useMemo(() => (data ? withSpeciesPhotos(data) : undefined), [data]);
  const gridTop = useRef<HTMLParagraphElement>(null);
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const { data: events } = useEvents();

  // Keep ?q= in sync so searches can be shared (and global search can link here).
  // Every address update builds on the latest one (functional form), so a
  // search update can't undo an event or sort chosen a moment earlier.
  useEffect(() => {
    const q = debounced.trim();
    if (q === (params.get('q') ?? '')) return;
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (q) next.set('q', q);
        else next.delete('q');
        next.delete('page'); // a new search starts again from page 1
        return next;
      },
      { replace: true },
    );
  }, [debounced, params, setParams]);

  // Counts with a species list, newest first, for the Event dropdown.
  const eventOptions = useMemo(
    () =>
      [...(events ?? [])]
        .filter(
          (e) =>
            e.hasResults !== false &&
            !e.subEvents?.length &&
            e.stats.some((k) => k.key === 'species'),
        )
        .sort((a, b) => b.startDate.localeCompare(a.startDate)),
    [events],
  );
  // With nothing chosen and no search, show the latest Great Backyard Bird Count.
  const defaultEvent = useMemo(
    () => eventOptions.find((e) => e.seriesId === DEFAULT_SERIES),
    [eventOptions],
  );
  const searching = debounced.trim() !== '';
  const eventParam = params.get('event');
  // ?event=all → every species; ?event=<slug> → that count; nothing → GBBC
  // (or, while searching without a choice, every count, as before).
  const selectedEvent =
    eventParam === 'all'
      ? undefined
      : eventParam
        ? eventOptions.find((e) => e.slug === eventParam)
        : searching
          ? undefined
          : defaultEvent;
  const eventValue = selectedEvent?.slug ?? 'all';
  // That count's own reporting frequencies, so "Most reported" ranks within it.
  const selectedResults = useEventResults(selectedEvent?.slug, Boolean(selectedEvent));
  const eventFrequency = useMemo(
    () =>
      new Map((selectedResults.data?.topSpecies ?? []).map((sp) => [sp.commonName, sp.frequency])),
    [selectedResults.data],
  );

  const species = useMemo(() => {
    const pool = selectedEvent
      ? (catalogue ?? [])
          .filter((sp) => (sp.eventSlugs ?? []).includes(selectedEvent.slug))
          .map((sp) => ({
            ...sp,
            // Rank by this count's own figures.
            eventSlugs: [selectedEvent.slug],
            frequency: eventFrequency.get(sp.commonName) ?? null,
          }))
      : (catalogue ?? []);
    // The search box matches species names (common or scientific) only.
    const hits = pool.filter(
      (sp) => !searching || matchesQuery(debounced, sp.commonName, sp.scientificName),
    );
    return sortSpecies(hits, sort);
  }, [catalogue, debounced, sort, searching, selectedEvent, eventFrequency]);

  // For the details panel: every count each species was recorded at (newest
  // first), and its rank by reporting frequency within the chosen count.
  const eventNames = useMemo(() => {
    const byStart = [...(events ?? [])].sort((a, b) => b.startDate.localeCompare(a.startDate));
    return new Map(byStart.map((e, i) => [e.slug, { name: e.shortName ?? e.name, order: i }]));
  }, [events]);
  const recordedAt = useMemo(
    () =>
      new Map(
        (catalogue ?? []).map((sp) => [
          sp.code,
          (sp.eventSlugs ?? [])
            .filter((slug) => eventNames.has(slug))
            .sort((a, b) => eventNames.get(a)!.order - eventNames.get(b)!.order)
            .map((slug) => eventNames.get(slug)!.name),
        ]),
      ),
    [catalogue, eventNames],
  );
  // Only species with a frequency are ranked (missing is not zero).
  const frequencies = useMemo(
    () => [...eventFrequency.values()].filter((f): f is number => f != null),
    [eventFrequency],
  );
  const rankIn = (freq: number | null | undefined) =>
    freq == null ? null : frequencies.filter((f) => f > freq).length + 1;

  // Wait for the chosen count's own figures too, so the order doesn't jump.
  const isPending = speciesPending || (Boolean(selectedEvent) && selectedResults.isPending);

  const chooseEvent = (value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('event', value);
        next.delete('page');
        return next;
      },
      { replace: true },
    );

  const pages = pageCount(species.length, SPECIES_PER_PAGE);
  const page = parsePage(params.get('page'), pages);
  const start = (page - 1) * SPECIES_PER_PAGE;
  const shown = species.slice(start, start + SPECIES_PER_PAGE);
  // Photos on this page, for the lightbox (species without a photo are skipped).
  const withPhoto = shown.filter((s) => s.image?.src);
  const photos: LightboxPhoto[] = withPhoto.map((s) => ({
    speciesName: s.commonName,
    image: s.image!,
    // Bottom-left of the enlarged photo: "Photographer / Macaulay Library".
    photoLabel: photoSourceLabel(s.image?.credit),
    info: (
      <SpeciesInfoPanel
        species={s}
        contributor={s.image?.credit}
        reporting={{
          eventName: selectedEvent ? (selectedEvent.shortName ?? selectedEvent.name) : undefined,
          rank: selectedEvent ? rankIn(s.frequency) : null,
          rankOf: frequencies.length,
          recordedAt: recordedAt.get(s.code) ?? [],
        }}
      />
    ),
  }));

  const goToPage = (next: number) => {
    // Jump (not smooth-scroll) to the grid top before the new page renders, so
    // only its first rows count as near the viewport and start loading.
    gridTop.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    setParams((prev) => {
      const nextParams = new URLSearchParams(prev);
      if (next <= 1) nextParams.delete('page');
      else nextParams.set('page', String(next));
      return nextParams;
    });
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
        <Select
          label="Event"
          className="w-full sm:w-[28rem]"
          value={eventValue}
          options={[
            { value: 'all', label: 'All events' },
            ...eventOptions.map((e) => ({ value: e.slug, label: e.name })),
          ]}
          onChange={chooseEvent}
        />
        <SearchInput
          label="Search species"
          placeholder={
            selectedEvent
              ? `Search species in ${selectedEvent.shortName ?? selectedEvent.name}…`
              : 'Search by species name (e.g. Myna, Hornbill)…'
          }
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          className="min-w-0 flex-1 basis-64"
        />
        <Select
          label="Sort by"
          className="w-full sm:w-52"
          value={sort}
          options={SPECIES_SORT_OPTIONS}
          onChange={(v) =>
            setParams(
              (prev) => {
                const next = new URLSearchParams(prev);
                if (v === 'reported') next.delete('sort');
                else next.set('sort', v);
                next.delete('page');
                return next;
              },
              { replace: true },
            )
          }
        />
      </div>

      <p ref={gridTop} role="status" aria-live="polite" className="scroll-mt-4 text-sm text-muted">
        {isPending
          ? 'Loading species…'
          : `${species.length.toLocaleString('en-IN')} species${
              selectedEvent ? ` recorded at ${selectedEvent.shortName ?? selectedEvent.name}` : ''
            }${
              pages > 1
                ? ` · showing ${start + 1}–${start + shown.length} (page ${page} of ${pages})`
                : ''
            }`}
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
          Try a different spelling or a scientific name, or choose another event above.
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
                    badgeLogo={statusLogo(s, sort)}
                    loadWhenNear
                    onOpen={photoIndex >= 0 ? () => setOpenPhoto(photoIndex) : undefined}
                  />
                </li>
              );
            })}
          </ul>
          <PhotoRights credits={withPhoto.map((s) => s.image?.credit)} className="-mt-2" />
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
      <DataDisclaimer />
    </div>
  );
}
