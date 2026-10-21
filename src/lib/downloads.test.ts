import { describe, expect, it } from 'vitest';
import { outputEvent, outputResults } from '@/test/outputsData';
import { allEventsRawFile, toCsv } from './downloads';

describe('toCsv', () => {
  it('escapes commas, quotes and newlines per RFC 4180', () => {
    const csv = toCsv(
      ['Name', 'Note'],
      [['Arts & Science College, Thrissur', 'said "hello"\nthere']],
    );
    expect(csv).toBe('Name,Note\r\n"Arts & Science College, Thrissur","said ""hello""\nthere"\r\n');
  });

  it('renders null/undefined as empty and keeps numbers as-is', () => {
    expect(toCsv(['a', 'b', 'c'], [[null, undefined, -5]])).toBe('a,b,c\r\n,,-5\r\n');
  });

  it('neutralises spreadsheet formulas in text cells', () => {
    expect(toCsv(['x'], [['=HYPERLINK("evil")']])).toContain(`"'=HYPERLINK(""evil"")"`);
  });
});

describe('allEventsRawFile (on the pipeline outputs)', () => {
  it('writes one row per region, and an event-level row when there are no regions', () => {
    const gbbc = outputEvent('gbbc-2026');
    const cbc = outputEvent('campus-bird-count-2026');
    const file = allEventsRawFile(
      [gbbc, cbc],
      new Map([
        [gbbc.slug, outputResults(gbbc.slug)],
        [cbc.slug, outputResults(cbc.slug)],
      ]),
    );
    const lines = file?.content.trim().split('\r\n') ?? [];
    expect(file?.filename).toBe('bci-raw-data.csv');
    expect(lines[0]).toBe(
      'Event,Slug,Category,Start date,End date,Data stage,Region level,Region ID,Region,Checklists,Species,eBirders',
    );
    expect(lines.filter((l) => l.includes(',gbbc-2026,'))).toHaveLength(37);
    expect(lines).toContain(
      'Great Backyard Bird Count 2026,gbbc-2026,main,2026-02-13,2026-02-16,Final results,state,IN-KL,Kerala,13057,354,723',
    );
    // CBC has campus figures but no state figures: one event-level row, blanks not zeros.
    expect(lines.filter((l) => l.includes(',campus-bird-count-2026,'))).toEqual([
      'Campus Bird Count 2026,campus-bird-count-2026,main,2026-02-13,2026-02-16,Final results,event,,,,,',
    ]);
    expect(file?.content).not.toMatch(/NaN|undefined|null/);
  });

  it('returns null with no events', () => {
    expect(allEventsRawFile([], new Map())).toBeNull();
  });
});
