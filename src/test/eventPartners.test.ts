import { describe, expect, it } from 'vitest';
import type { Partner } from '@/api/types';
import {
  allPartners,
  eventPartners,
  ORGANISATIONS,
  SERIES_PARTNERS,
} from '@/content/eventPartners';

// The supplied logo files (keys only; nothing is loaded).
const FILES = new Set(
  Object.keys(import.meta.glob('/public/images/Partners and Collaborators logos/logos/*')),
);
const onDisk = (src: string) => FILES.has(`/public${decodeURIComponent(src)}`);
const names = (seriesId: string) => eventPartners({ seriesId, partners: [] }).map((p) => p.name);
const fileOf = (p: Partner) =>
  decodeURIComponent(p.logo ?? '')
    .split('/')
    .pop();

describe('event partners', () => {
  it('lists each count’s partners from the sheet', () => {
    expect(names('gbbc')).toEqual([
      'Foundation for Ecological Security',
      'WWF',
      'Bird Count India',
    ]);
    expect(names('onam-bird-count')).toEqual(['Kerala Bird Monitoring', 'WWF']);
    expect(names('wild-bird-day')).toEqual(['Bird Count India']);
    expect(names('endemic-bird-day')).toEqual(['Bird Count India']);
    expect(names('himalayan-bird-count')).toEqual([
      'Royal Society for Protection of Nature',
      'Bird Conservation Nepal',
      'Bird Count India',
    ]);
    expect(names('tokhu-emong-bird-count')).toHaveLength(4);
    for (const bihu of ['bihu-bird-count', 'bohag-bihu-bird-count', 'magh-bihu-bird-count'])
      expect(names(bihu)).toEqual(['Assam Bird Monitoring Network']);
    expect(names('pongal-bird-count')).toEqual(['Tamil Birders Network']);
    expect(names('poila-baishakh-bird-count')).toEqual(['Birdwatchers’ Society']);
    expect(names('rajo-bird-count')).toEqual([
      'The Bhubaneswar Bird Walks',
      'Nandankanan Zoological Park',
      'Mad Martins',
    ]);
    expect(names('uttarakhand-bird-count')).toEqual(['Titli Trust', 'Doon Nature Walks']);
    expect(names('hareli-bird-count')).toHaveLength(6);
    expect(names('karnataka-rajyotsava-bird-count')).toEqual([
      'Karnataka Forest Department',
      'Karnataka Bird Monitoring Network',
    ]);
    // Counts not on the sheet have none (Campus Bird Count).
    expect(names('campus-bird-count')).toEqual([]);
  });

  it('gives each logo code to its own organisation, and every logo file exists', () => {
    const expected: Record<string, string> = {
      bci: 'BCI.png',
      fes: 'FES.png',
      wwf: 'WWF.png',
      kbm: 'KBM.png',
      rspn: 'RSFPON.png',
      bcn: 'BCN.png',
      ewn: 'EWN.png',
      fabmith: 'FABMITH.png',
      abmn: 'ABMN.png',
      tbn: 'TBN.png',
      bws: 'BS.png',
      tbbw: 'TBBW.png',
      nzp: 'NZP.png',
      mm: 'MM.png',
      tt: 'TT.png',
      dnw: 'DNW.png',
      bawoc: 'BAWOC.png',
    };
    for (const p of allPartners()) {
      if (expected[p.id]) {
        expect(fileOf(p), p.id).toBe(expected[p.id]);
        expect(onDisk(p.logo!), p.logo!).toBe(true);
      } else {
        expect(p.logo, p.id).toBeNull();
      }
    }
    // The Karnataka Rajyotsava event logo isn't given to either organisation.
    expect(allPartners().some((p) => p.logo?.includes('KRBC'))).toBe(false);
  });

  it('lists every organisation once on the About page', () => {
    const all = allPartners();
    expect(all).toHaveLength(Object.keys(ORGANISATIONS).length);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    const used = new Set(Object.values(SERIES_PARTNERS).flat());
    expect(used.size).toBe(all.length);
  });

  it('prefers partners listed in the event’s own data', () => {
    const own = [{ id: 'x', name: 'Listed in data' }];
    expect(eventPartners({ seriesId: 'gbbc', partners: own })).toBe(own);
    expect(allPartners([{ seriesId: 'gbbc', partners: own }]).at(-1)?.name).toBe('Listed in data');
  });
});
