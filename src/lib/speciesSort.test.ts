import { describe, expect, it } from 'vitest';
import type { SpeciesSummary } from '@/api/types';
import { parseSpeciesSort, sortSpecies, statusBadge } from './speciesSort';

const sp = (commonName: string, checklists: number | null): SpeciesSummary => ({
  code: commonName.toLowerCase(),
  commonName,
  scientificName: '',
  checklists,
});

const list = [
  sp('Crow', 50),
  sp('Myna', 200),
  sp('Monal', null),
  sp('Adjutant', 3),
  sp('Bulbul', 50),
];
const names = (s: SpeciesSummary[]) => s.map((x) => x.commonName);

describe('sortSpecies', () => {
  it('most reported: highest first, unknown counts last', () => {
    expect(names(sortSpecies(list, 'reported'))).toEqual([
      'Myna',
      'Bulbul',
      'Crow',
      'Adjutant',
      'Monal',
    ]);
  });

  it('least reported: the inverse order, unknown counts still last', () => {
    expect(names(sortSpecies(list, 'least'))).toEqual([
      'Adjutant',
      'Bulbul',
      'Crow',
      'Myna',
      'Monal',
    ]);
  });

  it('name A–Z', () => {
    expect(names(sortSpecies(list, 'az'))).toEqual(['Adjutant', 'Bulbul', 'Crow', 'Monal', 'Myna']);
  });

  it('does not mutate the input', () => {
    const copy = [...list];
    sortSpecies(list, 'least');
    expect(list).toEqual(copy);
  });
});

describe('parseSpeciesSort', () => {
  it('accepts known values and defaults to most reported', () => {
    expect(parseSpeciesSort('least')).toBe('least');
    expect(parseSpeciesSort('az')).toBe('az');
    expect(parseSpeciesSort(null)).toBe('reported');
    expect(parseSpeciesSort('bogus')).toBe('reported');
  });
});

describe('status sorts', () => {
  const withStatus = (
    name: string,
    checklists: number,
    status: SpeciesSummary['status'],
  ): SpeciesSummary => ({ ...sp(name, checklists), status });
  const birds = [
    withStatus('Myna', 900, { iucn: 'LC', soib: 'Low', migratory: 'Resident', endemic: null }),
    withStatus('Adjutant', 5, { iucn: 'EN', soib: 'High', migratory: 'Resident', endemic: null }),
    withStatus('Sarus', 40, { iucn: 'VU', soib: 'High', migratory: 'Resident', endemic: null }),
    withStatus('Babbler', 300, {
      iucn: 'LC',
      soib: 'Low',
      migratory: 'Resident',
      endemic: 'subcontinent',
    }),
    withStatus('Hornbill', 20, {
      iucn: 'LC',
      soib: 'Moderate',
      migratory: 'Resident',
      endemic: 'india',
    }),
    withStatus('Sandpiper', 60, {
      iucn: 'LC',
      soib: 'Moderate',
      migratory: 'Winter visitor',
      endemic: null,
    }),
    sp('Unknown', 1000),
  ];

  it('endemic: India, then subcontinent, then others by reports; unknown status last', () => {
    expect(names(sortSpecies(birds, 'endemic'))).toEqual([
      'Hornbill',
      'Babbler',
      'Myna',
      'Sandpiper',
      'Sarus',
      'Adjutant',
      'Unknown',
    ]);
  });

  it('SoIB: High, Moderate, Low', () => {
    expect(names(sortSpecies(birds, 'soib')).slice(0, 4)).toEqual([
      'Sarus',
      'Adjutant',
      'Sandpiper',
      'Hornbill',
    ]);
  });

  it('IUCN: most threatened first', () => {
    expect(names(sortSpecies(birds, 'iucn')).slice(0, 3)).toEqual(['Adjutant', 'Sarus', 'Myna']);
  });

  it('migratory: migrants before residents', () => {
    expect(names(sortSpecies(birds, 'migratory'))[0]).toBe('Sandpiper');
  });

  it('labels the status for the active sort only', () => {
    const hornbill = birds.find((b) => b.commonName === 'Hornbill')!;
    expect(statusBadge(hornbill, 'endemic')).toBe('Endemic to India');
    expect(statusBadge(hornbill, 'iucn')).toBe('IUCN: LC');
    expect(statusBadge(hornbill, 'soib')).toBe('SoIB: Moderate priority');
    expect(statusBadge(hornbill, 'reported')).toBeNull();
  });

  it('accepts the new sort values from the URL', () => {
    for (const v of ['endemic', 'soib', 'iucn', 'migratory'] as const) {
      expect(parseSpeciesSort(v)).toBe(v);
    }
  });
});
