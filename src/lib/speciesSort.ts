import type { SpeciesSummary } from '@/api/types';

export type SpeciesSort = 'reported' | 'least' | 'az' | 'soib';

export const SPECIES_SORT_OPTIONS: { value: SpeciesSort; label: string }[] = [
  { value: 'reported', label: 'Most reported' },
  { value: 'least', label: 'Least reported' },
  { value: 'az', label: 'Name (A–Z)' },
  { value: 'soib', label: 'SoIB priority' },
];

const SORTS = new Set<string>(SPECIES_SORT_OPTIONS.map((o) => o.value));

export function parseSpeciesSort(value: string | null): SpeciesSort {
  return value && SORTS.has(value) ? (value as SpeciesSort) : 'reported';
}

const byName = (a: SpeciesSummary, b: SpeciesSummary) => a.commonName.localeCompare(b.commonName);

/** Number of count editions that recorded the species; null when it appears in none. */
const editions = (s: SpeciesSummary) => (s.eventSlugs?.length ? s.eventSlugs.length : null);

/**
 * "Reported" = recorded in more count editions, then a higher average
 * reporting frequency (% of checklists). Species no count recorded go last.
 */
function byReported(a: SpeciesSummary, b: SpeciesSummary, dir: 1 | -1 = -1): number {
  const ea = editions(a);
  const eb = editions(b);
  if (ea === null && eb === null) return byName(a, b);
  if (ea === null) return 1;
  if (eb === null) return -1;
  return (ea - eb) * dir || ((a.frequency ?? 0) - (b.frequency ?? 0)) * dir || byName(a, b);
}

const SOIB_RANK: Record<string, number> = { High: 0, Moderate: 1, Low: 2 };

/**
 * Sorts a copy. "Least reported" is the exact inverse of "Most reported" for
 * recorded species. "SoIB priority" lists species the outputs flag, High
 * first, then the rest, each group ordered by how widely it was reported.
 */
export function sortSpecies(list: SpeciesSummary[], sort: SpeciesSort): SpeciesSummary[] {
  if (sort === 'az') return [...list].sort(byName);
  if (sort === 'reported' || sort === 'least') {
    return [...list].sort((a, b) => byReported(a, b, sort === 'reported' ? -1 : 1));
  }
  const rank = (s: SpeciesSummary) => SOIB_RANK[s.status?.soib ?? ''] ?? 99;
  return [...list].sort((a, b) => rank(a) - rank(b) || byReported(a, b));
}

/** Short label for a species under the given sort, e.g. "SoIB: High priority". */
export function statusBadge(species: SpeciesSummary, sort: SpeciesSort): string | null {
  const soib = species.status?.soib;
  return sort === 'soib' && soib ? `SoIB: ${soib} priority` : null;
}
