import { describe, expect, it } from 'vitest';
import type { SpeciesStatus, SpeciesSummary } from '@/api/types';
import {
  CLASSIFICATION_UNAVAILABLE,
  parseSpeciesSort,
  sortSpecies,
  statusBadge,
} from './speciesSort';

const status = (patch: Partial<SpeciesStatus>): SpeciesStatus => ({
  soib: null,
  iucn: 'Least Concern',
  endemicity: 'Non-endemic',
  endemicToIndia: false,
  endemicToSubcontinent: false,
  endemicToHimalaya: false,
  migratory: 'Resident',
  ...patch,
});

const sp = (
  commonName: string,
  editions: number,
  frequency: number | null,
  s?: Partial<SpeciesStatus>,
): SpeciesSummary => ({
  code: commonName.toLowerCase(),
  commonName,
  scientificName: '',
  checklists: null,
  frequency,
  eventSlugs: Array.from({ length: editions }, (_, i) => `e${i}`),
  ...(s ? { status: status(s) } : {}),
});

const list = [
  sp('Myna', 17, 55, { soib: 'Low' }),
  sp('Crow', 17, 40, { soib: 'Moderate', migratory: 'Resident & Altitudinal Migrant' }),
  sp('Adjutant', 2, 3, { soib: 'High', iucn: 'Endangered' }),
  sp('Hornbill', 5, 10, {
    soib: 'Moderate',
    iucn: 'Near Threatened',
    endemicity: 'Western Ghats',
    endemicToIndia: true,
    endemicToSubcontinent: true,
  }),
  sp('Sandpiper', 9, 20, { migratory: 'Winter Migrant' }),
  sp('Spiny Babbler', 1, 5), // not on the India checklist
  sp('Macaw', 0, null), // photo only, not in the sheet
];
const names = (s: SpeciesSummary[]) => s.map((x) => x.commonName);

describe('sortSpecies', () => {
  it('most reported: more editions first, then higher frequency; unrecorded last', () => {
    expect(names(sortSpecies(list, 'reported'))).toEqual([
      'Myna',
      'Crow',
      'Sandpiper',
      'Hornbill',
      'Adjutant',
      'Spiny Babbler',
      'Macaw',
    ]);
  });

  it('least reported: the inverse order, unrecorded still last', () => {
    expect(names(sortSpecies(list, 'least'))).toEqual([
      'Spiny Babbler',
      'Adjutant',
      'Hornbill',
      'Sandpiper',
      'Crow',
      'Myna',
      'Macaw',
    ]);
  });

  it('IUCN: most threatened first; unclassified species last', () => {
    const order = names(sortSpecies(list, 'iucn'));
    expect(order.slice(0, 2)).toEqual(['Adjutant', 'Hornbill']);
    expect(order.slice(-2)).toEqual(['Spiny Babbler', 'Macaw']);
  });

  it('SoIB: High, Moderate, Low, then not assessed, then unclassified', () => {
    expect(names(sortSpecies(list, 'soib'))).toEqual([
      'Adjutant',
      'Crow',
      'Hornbill',
      'Myna',
      'Sandpiper',
      'Spiny Babbler',
      'Macaw',
    ]);
  });

  it('Endemic: India endemics first', () => {
    expect(names(sortSpecies(list, 'endemic'))[0]).toBe('Hornbill');
  });

  it('Migratory: full migrants, then partial, then residents', () => {
    const order = names(sortSpecies(list, 'migratory'));
    expect(order.indexOf('Sandpiper')).toBeLessThan(order.indexOf('Crow'));
    expect(order.indexOf('Crow')).toBeLessThan(order.indexOf('Myna'));
  });

  it('labels the exact value, and never guesses', () => {
    const hornbill = list[3]!;
    expect(statusBadge(hornbill, 'iucn')).toBe('IUCN: Near Threatened');
    expect(statusBadge(hornbill, 'endemic')).toBe('Endemic to India · Western Ghats');
    expect(statusBadge(list[4]!, 'soib')).toBe('SoIB: not assessed');
    expect(statusBadge(list[1]!, 'migratory')).toBe('Resident & Altitudinal Migrant');
    expect(statusBadge(list[5]!, 'iucn')).toBe(CLASSIFICATION_UNAVAILABLE);
    expect(statusBadge(hornbill, 'reported')).toBeNull();
  });

  it('does not mutate the input', () => {
    const copy = [...list];
    sortSpecies(list, 'least');
    expect(list).toEqual(copy);
  });
});

describe('parseSpeciesSort', () => {
  it('accepts every option and defaults to most reported', () => {
    for (const v of ['least', 'az', 'iucn', 'soib', 'endemic', 'migratory'] as const) {
      expect(parseSpeciesSort(v)).toBe(v);
    }
    expect(parseSpeciesSort('bogus')).toBe('reported');
    expect(parseSpeciesSort(null)).toBe('reported');
  });
});
