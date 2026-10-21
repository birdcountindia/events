import { describe, expect, it } from 'vitest';
import type { SpeciesSummary } from '@/api/types';
import { parseSpeciesSort, sortSpecies, statusBadge } from './speciesSort';

const sp = (
  commonName: string,
  editions: number,
  frequency: number | null,
  soib?: 'High' | 'Moderate' | 'Low',
): SpeciesSummary => ({
  code: commonName.toLowerCase(),
  commonName,
  scientificName: '',
  checklists: null,
  frequency,
  eventSlugs: Array.from({ length: editions }, (_, i) => `e${i}`),
  ...(soib ? { status: { soib } } : {}),
});

const list = [
  sp('Crow', 17, 40),
  sp('Myna', 17, 55),
  sp('Monal', 0, null),
  sp('Adjutant', 2, 3, 'High'),
  sp('Bulbul', 9, 20),
];
const names = (s: SpeciesSummary[]) => s.map((x) => x.commonName);

describe('sortSpecies', () => {
  it('most reported: more editions first, then higher frequency; unrecorded last', () => {
    expect(names(sortSpecies(list, 'reported'))).toEqual([
      'Myna',
      'Crow',
      'Bulbul',
      'Adjutant',
      'Monal',
    ]);
  });

  it('least reported: the inverse order, unrecorded still last', () => {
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

  it('SoIB: flagged species first, then the rest by reporting', () => {
    expect(names(sortSpecies(list, 'soib'))[0]).toBe('Adjutant');
    expect(names(sortSpecies(list, 'soib'))[1]).toBe('Myna');
  });

  it('labels SoIB status only under the SoIB sort, and only when the outputs give it', () => {
    expect(statusBadge(list[3]!, 'soib')).toBe('SoIB: High priority');
    expect(statusBadge(list[0]!, 'soib')).toBeNull();
    expect(statusBadge(list[3]!, 'reported')).toBeNull();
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
    expect(parseSpeciesSort('soib')).toBe('soib');
    expect(parseSpeciesSort('iucn')).toBe('reported');
    expect(parseSpeciesSort(null)).toBe('reported');
  });
});
