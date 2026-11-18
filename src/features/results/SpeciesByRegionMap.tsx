import { lazy, Suspense, useMemo, useState } from 'react';
import type { EventResults } from '@/api/types';
import { BirdImage } from '@/components/media/BirdImage';
import { Chip } from '@/components/ui/Chip';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { Skeleton } from '@/components/ui/Skeleton';
import { photoForSpecies } from '@/content/speciesPhotos';

const RegionMap = lazy(() =>
  import('@/components/maps/RegionMap').then((m) => ({ default: m.RegionMap })),
);

/** The species list as the cards it replaces (all districts at once). */
export function SpeciesByRegionCards({
  list,
}: {
  list: NonNullable<EventResults['speciesByRegion']>;
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {list.map((r) => (
        <li key={r.region} className="border-2 border-hairline bg-surface p-4">
          <p className="mb-2 text-sm font-bold">{r.region}</p>
          <ol className="list-decimal space-y-0.5 pl-5 text-sm">
            {r.species.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}

/**
 * Most common species by district on the state's district map. Hovering over
 * (or focusing) a district shows its species, each with its photo; selecting
 * one keeps it on screen. Starts on the district with the most checklists.
 */
export function SpeciesByRegionMap({
  results,
  stateCode,
  stateName,
}: {
  results: EventResults;
  stateCode: string;
  stateName: string;
}) {
  const list = useMemo(() => results.speciesByRegion ?? [], [results.speciesByRegion]);
  // District id → its species (matched by the district's name in the results).
  const { speciesById, nameById } = useMemo(() => {
    const idByName = new Map(results.regions.map((r) => [r.name, r.id]));
    const speciesById = new Map<string, string[]>();
    const nameById = new Map<string, string>();
    for (const r of list) {
      const id = idByName.get(r.region);
      if (id) {
        speciesById.set(id, r.species);
        nameById.set(id, r.region);
      }
    }
    return { speciesById, nameById };
  }, [results.regions, list]);
  const busiest = useMemo(
    () =>
      [...results.regions]
        .filter((r) => speciesById.has(r.id))
        .sort((a, b) => (b.checklists ?? 0) - (a.checklists ?? 0))[0]?.id ?? null,
    [results.regions, speciesById],
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // Names the map reports, including districts without figures.
  const [mapNames, setMapNames] = useState<Map<string, string>>(new Map());
  const onHover = (id: string | null, name?: string) => {
    setHovered(id);
    if (id && name && mapNames.get(id) !== name) setMapNames((m) => new Map(m).set(id, name));
  };
  const selectedId = selected ?? busiest;
  const activeId = hovered ?? selectedId;
  const activeName = activeId
    ? (nameById.get(activeId) ??
      results.regions.find((r) => r.id === activeId)?.name ??
      mapNames.get(activeId) ??
      'This district')
    : null;
  const species = (activeId && speciesById.get(activeId)) || [];
  const photos = species.map((name) => photoForSpecies({ commonName: name, scientificName: '' }));
  const hoveredOther = Boolean(hovered && hovered !== selectedId);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Hover over or select a district on the map to see its most commonly reported species.
      </p>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
        <Suspense fallback={<Skeleton className="aspect-[4/3] w-full" />}>
          <RegionMap
            layerKey={stateCode}
            regions={results.regions}
            label={`Map of ${stateName}: select a district to see its most common species`}
            selectedId={selectedId}
            onSelect={setSelected}
            onHover={onHover}
            legend="below"
            mapClassName="mx-auto max-w-[24rem]"
          />
        </Suspense>
        <section
          aria-live="polite"
          aria-label="Most common species in the district"
          className="border-2 border-line bg-surface p-4 shadow-brut-sm"
          data-species-by-region
        >
          {activeId ? (
            <>
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <h4 className="font-display text-2xl">{activeName}</h4>
                <Chip tone="ongoing">
                  {hoveredOther ? 'Hovered district' : 'Selected district'}
                </Chip>
              </div>
              {species.length === 0 && (
                <p className="text-sm text-muted" data-no-species>
                  {results.regions.find((r) => r.id === activeId)?.checklists
                    ? `No species data is present for ${activeName} in this count’s results.`
                    : `No data is present for ${activeName} in this count: no checklists from this district are in the results.`}
                </p>
              )}
              {/* Equal photo frames, two to a row (a 2×2 grid, then the fifth), kept
                  short so the panel stays about as tall as the map beside it. */}
              {/* The list's items and the photo credit share one grid, so with an odd
                  number of species the credit fills the empty cell beside the last. */}
              <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                <ol className="contents">
                  {species.map((name, i) => (
                    <li key={name}>
                      <figure className="m-0">
                        <div className="relative">
                          <BirdImage
                            src={photos[i]?.thumb}
                            alt={name}
                            aspect="aspect-[16/9]"
                            className="border border-hairline"
                          />
                          <span
                            aria-hidden
                            className="absolute top-1.5 left-1.5 grid size-6 place-items-center rounded-full bg-surface font-display text-xs text-ink tabular shadow-sm"
                          >
                            {i + 1}
                          </span>
                        </div>
                        <figcaption className="mt-0.5 text-sm leading-tight font-semibold">
                          <span className="sr-only">{i + 1}. </span>
                          {name}
                        </figcaption>
                      </figure>
                    </li>
                  ))}
                </ol>
                <PhotoRights
                  credits={photos.filter((p) => p).map((p) => p!.contributor ?? null)}
                  className={
                    species.length % 2 === 1 ? 'self-end text-[0.68rem]' : 'col-span-2 mt-1'
                  }
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">No district has species figures for this count.</p>
          )}
        </section>
      </div>
      <details className="group">
        <summary className="cursor-pointer text-sm font-semibold underline underline-offset-4">
          All {list.length} districts as a list
        </summary>
        <div className="mt-4">
          <SpeciesByRegionCards list={list} />
        </div>
      </details>
    </div>
  );
}
