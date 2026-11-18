import { describe, expect, it } from 'vitest';
import {
  formatFrequency,
  formatCompact,
  formatShort,
  formatDate,
  formatDateRange,
  formatMonthRangeShort,
  formatNumber,
  formatPercentChange,
  monthsInRange,
  parseIsoDate,
  percentChange,
} from './format';

describe('formatNumber (en-IN)', () => {
  it('uses Indian digit grouping', () => {
    expect(formatNumber(148932)).toBe('1,48,932');
    expect(formatNumber(54382)).toBe('54,382');
    expect(formatNumber(12345678)).toBe('1,23,45,678');
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(0)).toBe('0');
  });

  it('never renders NaN or undefined', () => {
    expect(formatNumber(null)).toBe('N/A');
    expect(formatNumber(undefined)).toBe('N/A');
    expect(formatNumber(Number.NaN)).toBe('N/A');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('N/A');
    expect(formatNumber(null, 'Pending')).toBe('Pending');
  });

  it('rounds fractional values', () => {
    expect(formatNumber(1234.6)).toBe('1,235');
  });
});

describe('formatCompact', () => {
  it('uses Indian compact notation', () => {
    expect(formatCompact(40000)).toBe('40K');
    expect(formatCompact(150000)).toBe('1.5L');
    expect(formatCompact(null)).toBe('N/A');
  });
});

describe('percentChange', () => {
  it('computes signed change and guards division by zero', () => {
    expect(percentChange(110, 100)).toBeCloseTo(10);
    expect(percentChange(50, 0)).toBeNull();
    expect(percentChange(null, 10)).toBeNull();
    expect(formatPercentChange(12.94)).toBe('+12.9%');
    expect(formatPercentChange(-1.66)).toBe('−1.7%');
    expect(formatPercentChange(0)).toBe('±0%');
    expect(formatPercentChange(null)).toBe('N/A');
  });
});

describe('dates', () => {
  it('parses ISO dates without timezone drift', () => {
    expect(parseIsoDate('2026-01-01')).toEqual({ year: 2026, month: 0, day: 1 });
    expect(parseIsoDate('2026-13-01')).toBeNull();
    expect(parseIsoDate('15 Jan 2026')).toBeNull();
    expect(parseIsoDate(null)).toBeNull();
  });

  it('formats single dates', () => {
    expect(formatDate('2026-10-10')).toBe('10 October 2026');
    expect(formatDate(undefined)).toBe('Date to be announced');
  });

  it('collapses shared parts of a range', () => {
    expect(formatDateRange('2026-01-15', '2026-01-17')).toBe('15–17 January 2026');
    expect(formatDateRange('2026-10-30', '2026-11-02')).toBe('30 October – 2 November 2026');
    expect(formatDateRange('2026-12-28', '2027-01-03')).toBe('28 December 2026 – 3 January 2027');
    expect(formatDateRange('2026-10-10', '2026-10-10')).toBe('10 October 2026');
    expect(formatDateRange('2026-10-10', null)).toBe('10 October 2026');
  });

  it('formats short month chips across year boundaries', () => {
    expect(formatMonthRangeShort('2026-02-13', '2026-02-16')).toBe('FEB 2026');
    expect(formatMonthRangeShort('2025-10-01', '2025-11-30')).toBe('OCT–NOV 2025');
    expect(formatMonthRangeShort('2026-01-01', '2026-12-31')).toBe('JAN–DEC 2026');
    expect(formatMonthRangeShort('2026-12-20', '2027-01-05')).toBe('DEC 2026–JAN 2027');
  });

  it('lists months touched by a range', () => {
    expect(monthsInRange('2026-10-30', '2026-11-02')).toEqual([9, 10]);
    expect(monthsInRange('2026-12-20', '2027-01-05')).toEqual([0, 11]);
    expect(monthsInRange('2026-01-01', '2026-12-31')).toHaveLength(12);
  });
});

describe('formatShort', () => {
  it('uses K and M above a thousand, the full number below', () => {
    expect(formatShort(251)).toBe('251');
    expect(formatShort(7518)).toBe('7.5K');
    expect(formatShort(62013)).toBe('62K');
    expect(formatShort(806136)).toBe('806.1K');
    expect(formatShort(1234567)).toBe('1.2M');
    expect(formatShort(0)).toBe('0');
    expect(formatShort(null)).toBe('N/A');
  });
});

describe('formatFrequency', () => {
  it('never shows a reported species as 0%', () => {
    expect(formatFrequency(0.004)).toBe('<0.1%');
    expect(formatFrequency(0)).toBe('<0.1%');
    expect(formatFrequency(0.09)).toBe('<0.1%');
    expect(formatFrequency(0.1)).toBe('<1%');
    expect(formatFrequency(0.95)).toBe('<1%');
    expect(formatFrequency(1)).toBe('1%');
    expect(formatFrequency(13.62)).toBe('13.6%');
    expect(formatFrequency(null)).toBe('N/A');
  });
});
