import type { SpeciesStatus, SpeciesSummary } from '@/api/types';

export type SpeciesSort = 'reported' | 'least' | 'az' | 'endemic' | 'soib' | 'iucn' | 'migratory';

export const SPECIES_SORT_OPTIONS: { value: SpeciesSort; label: string }[] = [
  { value: 'reported', label: 'Most reported' },
  { value: 'least', label: 'Least reported' },
  { value: 'az', label: 'Name (A–Z)' },
  { value: 'endemic', label: 'Endemic' },
  { value: 'soib', label: 'SoIB priority' },
  { value: 'iucn', label: 'IUCN Red List' },
  { value: 'migratory', label: 'Migratory' },
];

const SORTS = new Set<string>(SPECIES_SORT_OPTIONS.map((o) => o.value));

export function parseSpeciesSort(value: string | null): SpeciesSort {
  return value && SORTS.has(value) ? (value as SpeciesSort) : 'reported';
}

/**
 * Rank for the status sorts: lower comes first. Species without status data
 * rank after every known value.
 */
const RANK: Record<'endemic' | 'soib' | 'iucn' | 'migratory', (s: SpeciesStatus) => number> = {
  // Endemic to India, then to the subcontinent, then not endemic.
  endemic: (s) => (s.endemic === 'india' ? 0 : s.endemic === 'subcontinent' ? 1 : 2),
  // State of India's Birds priority: High, Moderate, Low.
  soib: (s) => ({ High: 0, Moderate: 1, Low: 2 })[s.soib],
  // Most threatened first: CR, EN, VU, NT, LC.
  iucn: (s) => ({ CR: 0, EN: 1, VU: 2, NT: 3, LC: 4 })[s.iucn],
  // Migrants first (winter visitors, then local and altitudinal), residents last.
  migratory: (s) =>
    ({ 'Winter visitor': 0, 'Local migrant': 1, 'Altitudinal migrant': 2, Resident: 3 })[
      s.migratory
    ],
};

const byName = (a: SpeciesSummary, b: SpeciesSummary) => a.commonName.localeCompare(b.commonName);

/** Most reported first; species without a count go last. */
function byReported(a: SpeciesSummary, b: SpeciesSummary, dir: 1 | -1 = -1): number {
  if (a.checklists == null && b.checklists == null) return byName(a, b);
  if (a.checklists == null) return 1;
  if (b.checklists == null) return -1;
  return (a.checklists - b.checklists) * dir || byName(a, b);
}

/**
 * Sorts a copy. "Least reported" is the exact inverse of "Most reported" for
 * species with a count. The status sorts (endemic, SoIB, IUCN, migratory)
 * group species by that status, most notable first, and order each group by
 * how often it was reported.
 */
export function sortSpecies(list: SpeciesSummary[], sort: SpeciesSort): SpeciesSummary[] {
  if (sort === 'az') return [...list].sort(byName);
  if (sort === 'reported' || sort === 'least') {
    return [...list].sort((a, b) => byReported(a, b, sort === 'reported' ? -1 : 1));
  }
  const rank = RANK[sort];
  const of = (s: SpeciesSummary) => (s.status ? rank(s.status) : 99);
  return [...list].sort((a, b) => of(a) - of(b) || byReported(a, b));
}

/** Short label for a species under the given status sort, e.g. "Endemic to India". */
export function statusBadge(species: SpeciesSummary, sort: SpeciesSort): string | null {
  const s = species.status;
  if (!s) return null;
  switch (sort) {
    case 'endemic':
      return s.endemic === 'india'
        ? 'Endemic to India'
        : s.endemic === 'subcontinent'
          ? 'Subcontinent endemic'
          : 'Not endemic';
    case 'soib':
      return `SoIB: ${s.soib} priority`;
    case 'iucn':
      return `IUCN: ${s.iucn}`;
    case 'migratory':
      return s.migratory;
    default:
      return null;
  }
}
