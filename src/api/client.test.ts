import { describe, expect, it } from 'vitest';
import { matchesQuery, searchAll, searchKey } from './client';
import { OUTPUT_EVENTS as EVENTS } from '@/test/outputsData';
import type { SpeciesSummary } from './types';

const species: SpeciesSummary[] = [
  {
    code: 'inpeaf1',
    commonName: 'Indian Peafowl',
    scientificName: 'Pavo cristatus',
    checklists: 10,
  },
  {
    code: 'rewlap1',
    commonName: 'Red-wattled Lapwing',
    scientificName: 'Vanellus indicus',
    checklists: 5,
  },
];

describe('search helpers', () => {
  it('normalises case, accents and apostrophes', () => {
    expect(searchKey('Assam Bird Watchers’ Forum')).toBe('assam bird watchers forum');
    expect(searchKey('Café')).toBe('cafe');
  });

  it('requires every word to match', () => {
    expect(matchesQuery('backyard 2026', 'Great Backyard Bird Count 2026')).toBe(true);
    expect(matchesQuery('backyard 2019', 'Great Backyard Bird Count 2026')).toBe(false);
    expect(matchesQuery('   ', 'anything')).toBe(true);
  });
});

describe('searchAll', () => {
  it('finds events, species and locations', () => {
    const results = searchAll('kerala', EVENTS, species);
    expect(results.some((r) => r.kind === 'location' && r.label === 'Kerala')).toBe(true);

    const lapwing = searchAll('wattled', EVENTS, species);
    expect(lapwing).toEqual([
      expect.objectContaining({ kind: 'species', label: 'Red-wattled Lapwing' }),
    ]);

    const gbbc = searchAll('backyard', EVENTS, species);
    expect(gbbc[0]).toMatchObject({ kind: 'event', to: '/events/gbbc-2026' });
  });

  it('matches scientific names', () => {
    expect(searchAll('pavo', EVENTS, species)[0]?.label).toBe('Indian Peafowl');
  });

  it('ignores queries shorter than two characters', () => {
    expect(searchAll('a', EVENTS, species)).toEqual([]);
  });
});
