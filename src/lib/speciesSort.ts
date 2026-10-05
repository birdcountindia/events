import type { SpeciesSummary } from '@/api/types';

export type SpeciesSort = 'reported' | 'least' | 'az';

export const SPECIES_SORT_OPTIONS: { value: SpeciesSort; label: string }[] = [
  { value: 'reported', label: 'Most reported' },
  { value: 'least', label: 'Least reported' },
  { value: 'az', label: 'Name (A–Z)' },
];

export function parseSpeciesSort(value: string | null): SpeciesSort {
  return value === 'least' || value === 'az' ? value : 'reported';
}

/**
 * Sorts a copy. "Least reported" is the exact inverse of "Most reported" for
 * species with a count; species without a count go last either way. Ties
 * fall back to the common name so the order is stable.
 */
export function sortSpecies(list: SpeciesSummary[], sort: SpeciesSort): SpeciesSummary[] {
  const byName = (a: SpeciesSummary, b: SpeciesSummary) => a.commonName.localeCompare(b.commonName);
  if (sort === 'az') return [...list].sort(byName);
  const dir = sort === 'reported' ? -1 : 1;
  return [...list].sort((a, b) => {
    if (a.checklists == null && b.checklists == null) return byName(a, b);
    if (a.checklists == null) return 1;
    if (b.checklists == null) return -1;
    return (a.checklists - b.checklists) * dir || byName(a, b);
  });
}
