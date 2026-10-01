import { describe, expect, it } from 'vitest';
import { compareByStatus, deriveStatus, statusLongLabel, withStatus } from './status';

describe('deriveStatus', () => {
  const start = '2026-10-10';
  const end = '2026-10-12';

  it('is upcoming before the start date', () => {
    expect(deriveStatus(start, end, '2026-10-09')).toBe('upcoming');
  });

  it('treats start and end dates as inclusive', () => {
    expect(deriveStatus(start, end, '2026-10-10')).toBe('ongoing');
    expect(deriveStatus(start, end, '2026-10-12')).toBe('ongoing');
  });

  it('is past after the end date', () => {
    expect(deriveStatus(start, end, '2026-10-13')).toBe('past');
  });

  it('handles single-day events', () => {
    expect(deriveStatus(start, start, start)).toBe('ongoing');
    expect(deriveStatus(start, start, '2026-10-11')).toBe('past');
  });

  it('handles ranges across the year boundary', () => {
    expect(deriveStatus('2026-12-28', '2027-01-03', '2027-01-01')).toBe('ongoing');
    expect(deriveStatus('2026-12-28', '2027-01-03', '2026-12-27')).toBe('upcoming');
  });

  it('tolerates an end date before the start date', () => {
    expect(deriveStatus('2026-10-10', '2026-10-01', '2026-10-10')).toBe('ongoing');
    expect(deriveStatus('2026-10-10', '2026-10-01', '2026-10-11')).toBe('past');
  });
});

describe('withStatus', () => {
  const events = [
    { id: 'a', startDate: '2026-09-01', endDate: '2026-10-31' },
    { id: 'b', startDate: '2026-10-10', endDate: '2026-10-10' },
    { id: 'c', startDate: '2026-10-10', endDate: '2026-10-12' },
    { id: 'd', startDate: '2026-11-01', endDate: '2026-11-03' },
    { id: 'e', startDate: '2026-02-13', endDate: '2026-02-16' },
  ];

  it('marks the soonest upcoming events as next, including ties', () => {
    const result = withStatus(events, '2026-10-01');
    const next = result.filter((e) => e.isNext).map((e) => e.id);
    expect(next).toEqual(['b', 'c']);
    expect(result.find((e) => e.id === 'a')?.status).toBe('ongoing');
  });

  it('marks nothing as next when there is no upcoming event', () => {
    const result = withStatus(events, '2027-01-01');
    expect(result.every((e) => e.status === 'past')).toBe(true);
    expect(result.some((e) => e.isNext)).toBe(false);
  });

  it('supports multiple concurrent ongoing events', () => {
    const result = withStatus(events, '2026-10-11');
    expect(result.filter((e) => e.status === 'ongoing').map((e) => e.id)).toEqual(['a', 'c']);
  });

  it('sorts ongoing, then upcoming soonest-first, then past newest-first', () => {
    const sorted = withStatus(events, '2026-10-01').sort(compareByStatus);
    expect(sorted.map((e) => e.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});

describe('statusLongLabel', () => {
  it('uses wireframe wording', () => {
    expect(statusLongLabel('ongoing', false)).toBe('Happening now');
    expect(statusLongLabel('upcoming', true)).toBe('Next Event');
    expect(statusLongLabel('upcoming', false)).toBe('Upcoming');
    expect(statusLongLabel('past', false)).toBe('Completed');
  });
});
