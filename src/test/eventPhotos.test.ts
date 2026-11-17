import { describe, expect, it } from 'vitest';
import {
  buildEventPhotos,
  jpegSize,
  licenseUrl,
  parseAssetId,
  parseAssetMeta,
  parseCsv,
} from '../../scripts/bci-data/eventPhotos.mjs';

// As served by https://macaulaylibrary.org/asset/<id>/embed (trimmed).
const PAGE = `<html><head>
<meta property="og:title" content="ML641000000 - Lewis&#39;s Woodpecker - Macaulay Library">
<meta property="og:description" content="Macaulay Library ML641000000; Lewis&#39;s Woodpecker; Melanerpes lewis; © Grant Beverage; Boulder, Colorado, United States; 28 Aug 2025">
</head></html>`;

describe('event photos CSV', () => {
  it('reads quoted fields, CRLF and a BOM', () => {
    expect(parseCsv('﻿a,b\r\n"x, y","say ""hi"""\r\n\r\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'say "hi"'],
    ]);
  });

  it('accepts an asset id as a number, ML number or link', () => {
    expect(parseAssetId('612488413')).toBe(612488413);
    expect(parseAssetId('ML612488413')).toBe(612488413);
    expect(parseAssetId('https://macaulaylibrary.org/asset/612488413')).toBe(612488413);
    expect(parseAssetId('not an id')).toBeNull();
    expect(parseAssetId('')).toBeNull();
  });

  it('reads the photographer, species, place and date from the asset page', () => {
    expect(parseAssetMeta(PAGE)).toEqual({
      commonName: "Lewis's Woodpecker",
      scientificName: 'Melanerpes lewis',
      photographer: 'Grant Beverage',
      location: 'Boulder, Colorado, United States',
      date: '28 Aug 2025',
    });
    // Some pages leave out the species and date: those stay null.
    const short = PAGE.replace(
      /content="Macaulay[^"]*"/,
      'content="Macaulay Library ML1234567; © Eric Bodker; Humphreys, Tennessee, United States"',
    );
    expect(parseAssetMeta(short)).toEqual({
      commonName: null,
      scientificName: null,
      photographer: 'Eric Bodker',
      location: 'Humphreys, Tennessee, United States',
      date: null,
    });
    expect(parseAssetMeta('<html>Making sure you’re not a bot!</html>')).toBeNull();
  });

  it('reads a JPEG’s size from its header', () => {
    // SOI, APP0 (length 4), SOF0 with height 240 and width 320.
    const jpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x00, 0xf0,
      0x01, 0x40, 0x03,
    ]);
    expect(jpegSize(jpeg)).toEqual({ width: 320, height: 240 });
    expect(jpegSize(new Uint8Array([1, 2, 3]))).toBeNull();
  });

  it('links Creative Commons licences to their deed', () => {
    expect(licenseUrl('CC BY-SA 4.0')).toBe('https://creativecommons.org/licenses/by-sa/4.0/');
    expect(licenseUrl('CC BY-NC-SA 4.0')).toBe(
      'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    );
    expect(licenseUrl('')).toBeNull();
  });

  it('builds each event’s photos, with image, page and embed links', async () => {
    const csv = [
      'event,common_name,ml_asset_id,license',
      "gbbc-2026,Lewis's Woodpecker,ML641000000,CC BY-SA 4.0",
      'gbbc-2026,House Crow,641000000,', // duplicate
      'obc-2099,Myna,123456,', // unknown event
      'gbbc-2026,Common Myna,999999,', // details unavailable
      ',Myna,,',
    ].join('\n');
    const meta = parseAssetMeta(PAGE)!;
    const { events, warnings } = await buildEventPhotos(
      csv,
      (id) => (id === 641000000 ? { ...meta, width: 320, height: 213 } : null),
      new Set(['gbbc-2026']),
    );
    expect(events['gbbc-2026']).toHaveLength(2);
    const [first, second] = events['gbbc-2026']!;
    expect(first).toMatchObject({
      id: 'ML641000000',
      speciesName: "Lewis's Woodpecker",
      scientificName: 'Melanerpes lewis',
      photographer: 'Grant Beverage',
      date: '28 Aug 2025',
      width: 320,
      height: 213,
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://macaulaylibrary.org/asset/641000000',
      embedUrl: 'https://macaulaylibrary.org/asset/641000000/embed',
      image: {
        src: 'https://cdn.download.ams.birds.cornell.edu/api/v2/asset/641000000/640',
        fullSrc: 'https://cdn.download.ams.birds.cornell.edu/api/v2/asset/641000000/1200',
      },
    });
    // Unknown details stay null (never invented).
    expect(second).toMatchObject({ speciesName: 'Common Myna', photographer: null, date: null });
    expect(warnings).toEqual([
      expect.stringContaining('ML641000000 is listed twice'),
      expect.stringContaining('no event "obc-2099"'),
      expect.stringContaining("couldn't read details for ML999999"),
      expect.stringContaining('needs an event and a Macaulay Library asset id'),
    ]);
  });

  it('warns when the asset is a different bird from the one the CSV names', async () => {
    const { warnings } = await buildEventPhotos(
      'event,common_name,ml_asset_id\ngbbc-2026,House Crow,641000000',
      () => parseAssetMeta(PAGE),
    );
    expect(warnings[0]).toContain('"Lewis\'s Woodpecker" on the Macaulay Library');
  });
});
