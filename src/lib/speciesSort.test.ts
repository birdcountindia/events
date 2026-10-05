import { describe, expect, it } from 'vitest';
import type { SpeciesSummary } from '@/api/types';
import { parseSpeciesSort, sortSpecies } from './speciesSort';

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
