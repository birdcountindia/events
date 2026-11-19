import { describe, expect, it } from 'vitest';
import {
  allPartnerLogos,
  eventPartnerLogos,
  EVENT_PARTNER_LOGOS,
  partnerLogosForCode,
  PARTNER_LOGOS,
} from '@/content/eventPartners';
import { eventCode } from '@/content/eventBanners';

// The supplied logo files (keys only; nothing is loaded).
const FILES = new Set(
  Object.keys(import.meta.glob('/public/images/Partners and Collaborators logos/logos/*')),
);
const fileOf = (src: string) => decodeURIComponent(src).split('/').pop();
const codes = (eventCodeValue: string) => partnerLogosForCode(eventCodeValue).map((l) => l.code);

describe('partner logos', () => {
  it('shows each event’s logos exactly as the sheet maps them', () => {
    expect(EVENT_PARTNER_LOGOS).toEqual({
      GBBC: ['FES', 'WWF', 'BCI'],
      OBC: ['KBM'],
      WBD: ['BCI'],
      EBD: ['BCI'],
      HBC: ['RSFPON', 'BCN', 'BCI'],
      TEBC: ['EWN', 'FABMITH'],
      BBC: ['ABMN'],
      PBC: ['TBN'],
      PBBC: ['BWS'],
      RBC: ['TBBW', 'NZP', 'MM'],
      UBC: ['TT', 'DNW'],
      HaBC: ['BAWOC', 'FES'],
      KRBC: ['KRBC'],
    });
    for (const [event, logos] of Object.entries(EVENT_PARTNER_LOGOS))
      expect(codes(event), event).toEqual(logos);
  });

  it('finds an event’s logos through its series', () => {
    const of = (seriesId: string) => eventPartnerLogos({ seriesId }).map((l) => l.code);
    expect(of('gbbc')).toEqual(['FES', 'WWF', 'BCI']);
    expect(of('hareli-bird-count')).toEqual(['BAWOC', 'FES']);
    for (const bihu of ['bihu-bird-count', 'bohag-bihu-bird-count', 'magh-bihu-bird-count'])
      expect(of(bihu)).toEqual(['ABMN']);
    // Campus Bird Count isn't on the sheet.
    expect(eventCode({ seriesId: 'campus-bird-count' })).toBe('CBC');
    expect(of('campus-bird-count')).toEqual([]);
  });

  it('uses only supplied files, with BWS as BS.png and BCI as the round logo', () => {
    for (const l of allPartnerLogos())
      expect(FILES.has(`/public${decodeURIComponent(l.src)}`), l.src).toBe(true);
    const file = (code: string) => fileOf(allPartnerLogos().find((l) => l.code === code)!.src);
    expect(file('BWS')).toBe('BS.png');
    expect(file('BCI')).toBe('BCI.png');
    expect(
      Object.keys(PARTNER_LOGOS).every(
        (c) => fileOf(PARTNER_LOGOS[c]!.file) === `${c}.png` || c === 'BWS',
      ),
    ).toBe(true);
  });

  it('leaves out the collaborators marked in red', () => {
    const names = allPartnerLogos().map((l) => l.name);
    expect(codes('HaBC')).not.toContain('WWF');
    for (const left of [
      'Forest Department',
      'Nagaland Forest Management',
      'Department of Environment',
    ])
      expect(names.some((n) => n.includes(left))).toBe(false);
  });

  it('lists every logo once on About BCI: 18 in all', () => {
    const all = allPartnerLogos();
    expect(all).toHaveLength(18);
    expect(new Set(all.map((l) => l.code)).size).toBe(18);
  });
});
