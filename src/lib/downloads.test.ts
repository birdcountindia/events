import { describe, expect, it } from 'vitest';
import { MOCK_EVENTS } from '@/mocks/events';
import { buildEventResults } from '@/mocks/results';
import { allEventsRawFile, rawFile, summaryFile, timelineFile, toCsv } from './downloads';

const event = (slug: string) => {
  const e = MOCK_EVENTS.find((x) => x.slug === slug);
  if (!e) throw new Error(slug);
  return e;
};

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

describe('summaryFile', () => {
  it('lists each headline stat with stage, source and date', () => {
    const e = event('gbbc-2026');
    const file = summaryFile(e, buildEventResults(e));
    expect(file?.filename).toBe('gbbc-2026-summary.csv');
    const lines = file?.content.trim().split('\r\n') ?? [];
    expect(lines[0]).toBe('Event,Metric,Value,Note,Data stage,Source,As of');
    expect(lines).toHaveLength(1 + e.stats.length);
    expect(lines[1]).toContain('Final results');
  });

  it('marks pending values and returns null when nothing is published', () => {
    const rajo = event('rajo-bird-count-2026');
    expect(summaryFile(rajo, buildEventResults(rajo))).toBeNull();
    const wbd = event('wild-bird-day-2026');
    expect(summaryFile(wbd, null)).toBeNull();
  });
});

describe('timelineFile', () => {
  it('writes years in ascending order', () => {
    const e = event('gbbc-2026');
    const rows = timelineFile(e, buildEventResults(e))?.content.trim().split('\r\n') ?? [];
    expect(rows[0]).toBe('Year,eBirders,Checklists,Species,Districts');
    expect(rows[1]?.startsWith('2013,')).toBe(true);
    expect(rows[rows.length - 1]?.startsWith('2026,')).toBe(true);
  });

  it('keeps gaps empty rather than writing NaN', () => {
    const e = event('campus-bird-count-2026');
    const content = timelineFile(e, buildEventResults(e))?.content ?? '';
    expect(content).toContain('2021,,3880,365,');
    expect(content).not.toMatch(/NaN|undefined|null/);
  });

  it('returns null without history', () => {
    expect(timelineFile(event('gbbc-2026'), null)).toBeNull();
  });
});

describe('rawFile', () => {
  it('produces valid JSON with regions, species and campuses', () => {
    const e = event('campus-bird-count-2026');
    const file = rawFile(e, buildEventResults(e));
    const data = JSON.parse(file?.content ?? '{}');
    expect(data.event.slug).toBe('campus-bird-count-2026');
    expect(data.regions.length).toBe(36);
    expect(data.campuses.length).toBeGreaterThan(400);
    expect(data.species[0]).not.toHaveProperty('image');
  });

  it('returns null when there is no detailed data', () => {
    const e = event('wild-bird-day-2026');
    expect(rawFile(e, buildEventResults(e))).toBeNull();
  });
});

describe('allEventsRawFile', () => {
  it('writes one row per region, and an event-level row when there are no regions', () => {
    const gbbc = event('gbbc-2026');
    const wbd = event('wild-bird-day-2026');
    const file = allEventsRawFile(
      [gbbc, wbd],
      new Map([
        [gbbc.slug, buildEventResults(gbbc)],
        [wbd.slug, buildEventResults(wbd)],
      ]),
    );
    const lines = file?.content.trim().split('\r\n') ?? [];
    expect(file?.filename).toBe('bci-raw-data.csv');
    expect(lines[0]).toBe(
      'Event,Slug,Category,Start date,End date,Data stage,Region level,Region ID,Region,Checklists,Species,eBirders',
    );
    expect(lines.filter((l) => l.includes(',gbbc-2026,'))).toHaveLength(36);
    expect(lines.filter((l) => l.includes(',wild-bird-day-2026,'))).toEqual([
      'Wild Bird Day 2026,wild-bird-day-2026,main,2026-10-10,2026-10-10,Results not yet available,event,,,,,',
    ]);
    expect(file?.content).not.toMatch(/NaN|undefined|null/);
  });

  it('returns null with no events', () => {
    expect(allEventsRawFile([], new Map())).toBeNull();
  });
});
