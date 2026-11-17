import type { SpeciesSummary } from '@/api/types';

const key = (name: string) => name.trim().toLowerCase();

/**
 * Adds each species' classification (and any missing scientific name or eBird
 * code) from the species catalogue, matched by common name as the outputs
 * write it. Event species lists don't carry the classification themselves.
 */
export function withCatalogueStatus(
  species: SpeciesSummary[],
  catalogue: SpeciesSummary[],
): SpeciesSummary[] {
  const byName = new Map(catalogue.map((s) => [key(s.commonName), s]));
  return species.map((s) => {
    const known = byName.get(key(s.commonName));
    if (!known) return s;
    return {
      ...s,
      scientificName: s.scientificName || known.scientificName,
      ebirdCode: s.ebirdCode ?? known.ebirdCode,
      status: s.status ?? known.status,
    };
  });
}

/**
 * Species of an event that the State of India's Birds reference sheet classes
 * as High priority, most reported first (by reporting frequency in the event).
 */
export function highPrioritySpecies(
  eventSpecies: SpeciesSummary[],
  catalogue: SpeciesSummary[],
): SpeciesSummary[] {
  return withCatalogueStatus(eventSpecies, catalogue)
    .filter((s) => s.status?.soib === 'High')
    .sort((a, b) => (b.frequency ?? -1) - (a.frequency ?? -1));
}
