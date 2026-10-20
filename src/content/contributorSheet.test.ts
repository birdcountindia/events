import { describe, expect, it } from 'vitest';
import { cleanText, parseContributorSheet } from './contributorSheet';

describe('parseContributorSheet', () => {
  it('finds columns by name, whatever their spacing or case', () => {
    const rows = [
      ['COMMON.NAME', 'SCIENTIFIC.NAME', 'contributor '],
      ['Blue Whistling-Thrush', 'Myophonus caeruleus', 'Marco Valentini'],
    ];
    expect(parseContributorSheet(rows)).toEqual([
      {
        commonName: 'Blue Whistling-Thrush',
        scientificName: 'Myophonus caeruleus',
        contributor: 'Marco Valentini',
      },
    ]);
    const reordered = [
      [' Contributor', 'Common Name'],
      ['Alen Alex', 'Malabar Gray Hornbill'],
    ];
    expect(parseContributorSheet(reordered)[0]).toEqual({
      commonName: 'Malabar Gray Hornbill',
      scientificName: '',
      contributor: 'Alen Alex',
    });
  });

  it('cleans spacing, keeps accents, and skips rows without a name', () => {
    const rows = [
      ['COMMON.NAME', 'contributor'],
      ['  Red-billed Chough ', 'Ajay  Kumar'],
      ['Scaly Laughingthrush', 'Alper Yılmaz'],
      ['Black Noddy', null],
      [null, 'Nobody'],
    ];
    expect(parseContributorSheet(rows).map((r) => [r.commonName, r.contributor])).toEqual([
      ['Red-billed Chough', 'Ajay Kumar'],
      ['Scaly Laughingthrush', 'Alper Yılmaz'],
      ['Black Noddy', ''],
    ]);
  });

  it('rejects a sheet without the needed columns', () => {
    expect(() => parseContributorSheet([['Species', 'Notes']])).toThrow(/contributor/);
  });

  it('cleanText handles non-strings', () => {
    expect(cleanText(undefined)).toBe('');
    expect(cleanText(42)).toBe('42');
  });
});
