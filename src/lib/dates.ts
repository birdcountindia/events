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
