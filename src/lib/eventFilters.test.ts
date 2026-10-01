import { describe, expect, it } from 'vitest';
import { MOCK_EVENTS } from '@/mocks/events';
import {
  DEFAULT_FILTERS,
  filterEvents,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  type EventFilterState,
} from './eventFilters';
import { withStatus } from './status';

const events = withStatus(MOCK_EVENTS, '2026-10-01');
const run = (f: Partial<EventFilterState>) =>
  filterEvents(events, { ...DEFAULT_FILTERS, ...f }).map((e) => e.slug);

describe('filterEvents', () => {
  it('returns everything with default filters', () => {
    expect(run({})).toHaveLength(MOCK_EVENTS.length);
  });

  it('searches names, short names and places', () => {
    expect(run({ q: 'gbbc' })).toContain('gbbc-2026');
    expect(run({ q: 'Kerala' })).toEqual(['onam-bird-count-2026']);
    expect(run({ q: 'bhutan' })).toEqual(['himalayan-bird-count-2026']);
    expect(run({ q: 'BIHU' }).length).toBe(4);
  });

  it('filters by type, status and month', () => {
    expect(
      run({ type: 'partner' }).every(
        (s) => MOCK_EVENTS.find((e) => e.slug === s)?.category === 'partner',
      ),
    ).toBe(true);
    expect(run({ status: 'upcoming' })).toContain('wild-bird-day-2026');
    expect(run({ status: 'upcoming' })).not.toContain('gbbc-2026');
    expect(run({ month: 1 })).toEqual(
      expect.arrayContaining(['gbbc-2026', 'campus-bird-count-2026']),
    );
  });

  it('matches events that span months and year boundaries', () => {
    // Karnataka Rajyotsava runs 30 Oct – 2 Nov: it belongs to both months.
    expect(run({ month: 9 })).toContain('karnataka-rajyotsava-bird-count-2026');
    expect(run({ month: 10 })).toContain('karnataka-rajyotsava-bird-count-2026');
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
