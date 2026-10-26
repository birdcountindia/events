import { describe, expect, it } from 'vitest';
import type { SpeciesSummary } from '@/api/types';
import { ebirdRegionUrl, speciesFactLink, speciesLinks } from './externalLinks';

const base: SpeciesSummary = {
  code: 'x',
  commonName: 'House Sparrow',
  scientificName: 'Passer domesticus',
  checklists: null,
  ebirdCode: 'houspa',
};
const assessed = (soib: string | null): SpeciesSummary => ({
  ...base,
  status: {
    soib,
    iucn: 'Least Concern',
    endemicity: 'Non-endemic',
    endemicToIndia: false,
    endemicToSubcontinent: false,
    endemicToHimalaya: false,
    migratory: 'Resident',
  },
});

describe('external links', () => {
  it('links SoIB-assessed species to their SoIB factsheet', () => {
    expect(speciesFactLink(assessed('Moderate'))).toEqual({
      label: 'SoIB factsheet',
      href: 'https://stateofindiasbirds.in/species/houspa/',
    });
  });

  it('falls back to Birds of the World when SoIB has no assessment', () => {
    expect(speciesFactLink(assessed(null))?.href).toBe(
      'https://birdsoftheworld.org/bow/species/houspa/cur/introduction',
    );
    expect(speciesFactLink(base)?.label).toBe('Birds of the World');
  });

  it('adds the eBird species page for India, and nothing without a code', () => {
    expect(speciesLinks(base).map((l) => l.href)).toContain('https://ebird.org/species/houspa/IN');
    expect(speciesLinks({ ...base, ebirdCode: undefined })).toEqual([]);
  });

  it('builds eBird region pages', () => {
    expect(ebirdRegionUrl('IN-KL-TV')).toBe('https://ebird.org/region/IN-KL-TV');
  });
});
