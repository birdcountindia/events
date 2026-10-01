/**
 * "Today" as an ISO date (YYYY-MM-DD) in India Standard Time, so an event's status
 * flips at midnight IST regardless of the viewer's timezone. VITE_REFERENCE_DATE
 * pins the date for tests and screenshots.
 */
export function getToday(now: Date = new Date()): string {
  const pinned = import.meta.env.VITE_REFERENCE_DATE;
  if (pinned && /^\d{4}-\d{2}-\d{2}$/.test(pinned)) return pinned;
  return toIstIsoDate(now);
}

export function toIstIsoDate(date: Date): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Whole days from `fromIso` to `toIso` (both "YYYY-MM-DD"); negative if in the past. */
export function daysBetween(fromIso: string, toIso: string): number {
  const toUtc = (iso: string) =>
    Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
  return Math.round((toUtc(toIso) - toUtc(fromIso)) / 86_400_000);
}

export function countdownLabel(days: number): string {
  if (days <= 0) return 'Starts today';
  if (days === 1) return 'Starts tomorrow';
  return `Starts in ${days} days`;
}
