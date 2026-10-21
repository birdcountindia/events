import { describe, expect, it } from 'vitest';
import { OUTPUT_EVENTS } from '@/test/outputsData';
import {
  DEFAULT_FILTERS,
  filterEvents,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  type EventFilterState,
} from './eventFilters';
import { withStatus } from './status';

const events = withStatus(OUTPUT_EVENTS, '2026-10-01');
const run = (f: Partial<EventFilterState>) =>
  filterEvents(events, { ...DEFAULT_FILTERS, ...f }).map((e) => e.slug);

describe('filterEvents (on the pipeline outputs)', () => {
  it('returns everything with default filters', () => {
    expect(run({})).toHaveLength(OUTPUT_EVENTS.length);
  });

  it('searches names, short names and places', () => {
    expect(run({ q: 'gbbc' })).toContain('gbbc-2026');
    expect(run({ q: 'onam' }).sort()).toEqual(['onam-bird-count-2025', 'onam-bird-count-2026']);
    expect(run({ q: 'Kerala' }).sort()).toEqual(['onam-bird-count-2025', 'onam-bird-count-2026']);
    expect(run({ q: 'BIHU' }).sort()).toEqual([
      'bihu-bird-count-2026',
      'bohag-bihu-bird-count-2026',
      'magh-bihu-bird-count-2026',
    ]);
  });

  it('filters by type, status and month', () => {
    expect(
      run({ type: 'partner' }).every(
        (s) => OUTPUT_EVENTS.find((e) => e.slug === s)?.category === 'partner',
      ),
    ).toBe(true);
    // Every edition in the outputs has already happened.
    expect(run({ status: 'upcoming' })).toEqual([]);
    expect(run({ month: 1 })).toEqual(
      expect.arrayContaining(['gbbc-2026', 'campus-bird-count-2026']),
    );
  });

  it('matches events that span months (Bihu: January to April)', () => {
    expect(run({ month: 2 })).toContain('bihu-bird-count-2026');
  });

  it('combines filters (AND) and can produce no matches', () => {
    expect(run({ q: 'onam', status: 'upcoming' })).toEqual([]);
    expect(run({ q: 'zzzz' })).toEqual([]);
  });
});

describe('URL filters', () => {
  it('round-trips through the query string', () => {
    const f: EventFilterState = {
      q: 'campus',
      type: 'main',
      month: 1,
      status: 'past',
      view: 'grid',
    };
    expect(parseFilters(serializeFilters(f))).toEqual(f);
  });

  it('omits defaults and ignores invalid values', () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe('');
    expect(parseFilters(new URLSearchParams('type=space&month=13&status=soon&view=cards'))).toEqual(
      DEFAULT_FILTERS,
    );
  });

  it('detects active filters', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, month: 0 })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, q: '   ' })).toBe(false);
  });
});
