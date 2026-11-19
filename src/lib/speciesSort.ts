import type { SpeciesStatus, SpeciesSummary } from '@/api/types';
import { iucnLogo, soibLogo, type ConservationLogo } from '@/content/conservationLogos';

export type SpeciesSort = 'reported' | 'least' | 'az' | 'iucn' | 'soib' | 'endemic' | 'migratory';

export const SPECIES_SORT_OPTIONS: { value: SpeciesSort; label: string }[] = [
  { value: 'reported', label: 'Most reported' },
  { value: 'least', label: 'Least reported' },
  { value: 'az', label: 'Name (A–Z)' },
  { value: 'iucn', label: 'IUCN Red List' },
  { value: 'soib', label: 'SoIB priority' },
  { value: 'endemic', label: 'Endemic' },
  { value: 'migratory', label: 'Migratory' },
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

/** Position of a value in a fixed order; unknown values after the known ones. */
const position = (order: readonly string[], value: string | null) => {
  const i = value === null ? -1 : order.indexOf(value);
  return i < 0 ? order.length : i;
};

// Most threatened first. "Not recognized": IUCN doesn't treat it as a species.
const IUCN_ORDER = [
  'Critically Endangered',
  'Endangered',
  'Vulnerable',
  'Near Threatened',
  'Data Deficient',
  'Least Concern',
  'Not recognized',
] as const;
const SOIB_ORDER = ['High', 'Moderate', 'Low'] as const;
// Grouped by the first part of the value: full migrants, then partial
// (resident & …), residents, and uncertain status last.
const MIGRATORY_ORDER = [
  'Winter Migrant',
  'Summer Migrant',
  'Passage Migrant',
  'Within-India Migrant',
  'Local Migrant',
  'Altitudinal Migrant',
  'Localized Summer Migrant',
  'Resident &',
  'Resident',
  'Uncertain',
] as const;

/** Rank under a classification sort (lower first). */
const RANK: Record<'iucn' | 'soib' | 'endemic' | 'migratory', (s: SpeciesStatus) => number> = {
  iucn: (s) => position(IUCN_ORDER, s.iucn),
  // Not assessed (blank in the sheet) after Low.
  soib: (s) => position(SOIB_ORDER, s.soib),
  endemic: (s) =>
    s.endemicToIndia ? 0 : s.endemicToSubcontinent ? 1 : s.endemicToHimalaya ? 2 : 3,
  migratory: (s) => {
    const m = s.migratory ?? '';
    const i = MIGRATORY_ORDER.findIndex((p) =>
      p === 'Resident' ? m === 'Resident' || m.startsWith('Resident (') : m.startsWith(p),
    );
    return i < 0 ? MIGRATORY_ORDER.length : i;
  },
};

/**
 * Sorts a copy. "Least reported" is the exact inverse of "Most reported" for
 * recorded species. The classification sorts group species by the value in
 * the SoIB reference sheet, in a fixed order, and order each group by how
 * widely it was reported. Species not in the sheet go last.
 */
export function sortSpecies(list: SpeciesSummary[], sort: SpeciesSort): SpeciesSummary[] {
  if (sort === 'az') return [...list].sort(byName);
  if (sort === 'reported' || sort === 'least') {
    return [...list].sort((a, b) => byReported(a, b, sort === 'reported' ? -1 : 1));
  }
  const rank = RANK[sort];
  const of = (s: SpeciesSummary) => (s.status ? rank(s.status) : 999);
  return [...list].sort((a, b) => of(a) - of(b) || byReported(a, b));
}

/** IUCN, SoIB, Endemic or Migratory: sorts that use the reference sheet. */
export const isClassificationSort = (sort: SpeciesSort) =>
  sort !== 'reported' && sort !== 'least' && sort !== 'az';

export const CLASSIFICATION_UNAVAILABLE = 'Classification unavailable';

/** Label for a species under a classification sort, exactly as the sheet states it. */
export function statusBadge(species: SpeciesSummary, sort: SpeciesSort): string | null {
  if (!isClassificationSort(sort)) return null;
  const s = species.status;
  if (!s) return CLASSIFICATION_UNAVAILABLE;
  switch (sort) {
    case 'iucn':
      return s.iucn ? `IUCN: ${s.iucn}` : 'IUCN: not available';
    case 'soib':
      return s.soib ? `SoIB: ${s.soib} priority` : 'SoIB: not assessed';
    case 'endemic':
      if (s.endemicToIndia) return `Endemic to India${region(s)}`;
      if (s.endemicToSubcontinent) return `Subcontinent endemic${region(s)}`;
      if (s.endemicToHimalaya) return `Himalayan endemic${region(s)}`;
      return 'Not endemic';
    case 'migratory':
      return s.migratory ?? 'Migratory status not available';
  }
}

/** The logo for the label above, under the IUCN and SoIB sorts only (null when unknown). */
export function statusLogo(species: SpeciesSummary, sort: SpeciesSort): ConservationLogo | null {
  if (sort === 'iucn') return iucnLogo(species.status?.iucn);
  if (sort === 'soib') return soibLogo(species.status?.soib);
  return null;
}

const region = (s: SpeciesStatus) =>
  s.endemicity && s.endemicity !== 'Non-endemic' ? ` · ${s.endemicity}` : '';
