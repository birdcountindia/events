/** Number and date formatting. All numbers use Indian digit grouping (1,48,932). */

const integerFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const compactFormatter = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export const NOT_AVAILABLE = 'N/A';
export const PENDING = 'Pending';

export function isPresent(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * A reporting frequency (%) that never reads as 0 for a species that was
 * reported: under 0.1 → "<0.1%", under 1 → "<1%", otherwise one decimal
 * place ("13.6%").
 */
export function formatFrequency(
  value: number | null | undefined,
  fallback = NOT_AVAILABLE,
): string {
  if (!isPresent(value)) return fallback;
  if (value < 0.1) return '<0.1%';
  if (value < 1) return '<1%';
  return `${value.toLocaleString('en-IN', { maximumFractionDigits: 1 })}%`;
}

/** 148932 → "1,48,932". Missing / non-finite values render as the fallback, never NaN. */
export function formatNumber(value: number | null | undefined, fallback = NOT_AVAILABLE): string {
  return isPresent(value) ? integerFormatter.format(Math.round(value)) : fallback;
}

/** 40000 → "40K", 150000 → "1.5L" (Indian compact notation, used on chart axes). */
export function formatCompact(value: number | null | undefined, fallback = NOT_AVAILABLE): string {
  return isPresent(value) ? compactFormatter.format(value) : fallback;
}

/** Percentage change between two values, or null when it can't be computed. */
export function percentChange(
  current: number | null | undefined,
  previous: number | null | undefined,
): number | null {
  if (!isPresent(current) || !isPresent(previous) || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatPercentChange(change: number | null): string {
  if (change === null) return NOT_AVAILABLE;
  const rounded = Math.round(change * 10) / 10;
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '±';
  return `${sign}${Math.abs(rounded).toLocaleString('en-IN')}%`;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

interface DateParts {
  year: number;
  month: number; // 0-11
  day: number;
}

/** Parses "YYYY-MM-DD" without timezone conversion. Returns null for malformed input. */
export function parseIsoDate(iso: string | null | undefined): DateParts | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

export function monthName(monthIndex: number): string {
  return MONTHS[monthIndex] ?? '';
}

export function shortMonth(monthIndex: number): string {
  return monthName(monthIndex).slice(0, 3);
}

/** "2026-01-15" → "15 January 2026" */
export function formatDate(
  iso: string | null | undefined,
  fallback = 'Date to be announced',
): string {
  const d = parseIsoDate(iso);
  return d ? `${d.day} ${monthName(d.month)} ${d.year}` : fallback;
}

/**
 * Human date range, collapsing shared parts:
 *  15–17 January 2026 · 30 October – 2 November 2026 · 28 December 2026 – 3 January 2027
 */
export function formatDateRange(
  startIso: string | null | undefined,
  endIso: string | null | undefined,
): string {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  if (!s) return formatDate(null);
  if (!e || (s.year === e.year && s.month === e.month && s.day === e.day)) {
    return formatDate(startIso);
  }
  if (s.year !== e.year) return `${formatDate(startIso)} – ${formatDate(endIso)}`;
  if (s.month !== e.month) {
    return `${s.day} ${monthName(s.month)} – ${e.day} ${monthName(e.month)} ${e.year}`;
  }
  return `${s.day}–${e.day} ${monthName(s.month)} ${s.year}`;
}

/** Compact chip label: "FEB 2026", "OCT–NOV 2025", "DEC 2026–JAN 2027". */
export function formatMonthRangeShort(
  startIso: string | null | undefined,
  endIso: string | null | undefined,
): string {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso) ?? s;
  if (!s || !e) return 'TBA';
  const sm = shortMonth(s.month).toUpperCase();
  const em = shortMonth(e.month).toUpperCase();
  if (s.year !== e.year) return `${sm} ${s.year}–${em} ${e.year}`;
  if (s.month !== e.month) return `${sm}–${em} ${e.year}`;
  return `${sm} ${s.year}`;
}

/** "2026-05-05T10:30:00+05:30" → "5 May 2026" */
export function formatTimestampDate(iso: string | null | undefined): string {
  if (!iso) return NOT_AVAILABLE;
  return formatDate(iso.slice(0, 10), NOT_AVAILABLE);
}

/** Months (0-11) touched by a date range, handling year boundaries. */
export function monthsInRange(startIso: string, endIso: string): number[] {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso) ?? s;
  if (!s || !e) return [];
  const months = new Set<number>();
  let y = s.year;
  let m = s.month;
  // A range can't touch more than 12 distinct months.
  for (let i = 0; i < 12; i++) {
    months.add(m);
    if (y === e.year && m === e.month) break;
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
    if (y > e.year) break;
  }
  return [...months].sort((a, b) => a - b);
}

const shortFormatter = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/**
 * Thousands/millions as K and M: 7,518 → "7.5K", 8,06,136 → "806.1K",
 * 1,234,567 → "1.2M". Below 1,000 the number is shown in full.
 */
export function formatShort(value: number | null | undefined, fallback = NOT_AVAILABLE): string {
  if (!isPresent(value)) return fallback;
  return Math.abs(value) < 1000 ? formatNumber(value) : shortFormatter.format(value);
}
