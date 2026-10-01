/**
 * Event status is always derived from dates, never stored. Dates are ISO
 * "YYYY-MM-DD" strings, so lexical comparison equals chronological comparison.
 * Start and end dates are inclusive.
 */
export type EventStatus = 'ongoing' | 'upcoming' | 'past';

export function deriveStatus(startDate: string, endDate: string, today: string): EventStatus {
  // Guard against bad data where the end precedes the start.
  const end = endDate < startDate ? startDate : endDate;
  if (today < startDate) return 'upcoming';
  if (today > end) return 'past';
  return 'ongoing';
}

/** Chip wording, as in the mockups. */
export const STATUS_CHIP_LABEL: Record<EventStatus, string> = {
  ongoing: 'Ongoing',
  upcoming: 'Upcoming',
  past: 'Past',
};

/** Long-form wording, as in the wireframes. */
export function statusLongLabel(status: EventStatus, isNext: boolean): string {
  if (status === 'ongoing') return 'Happening now';
  if (status === 'upcoming') return isNext ? 'Next Event' : 'Upcoming';
  return 'Completed';
}

interface Dated {
  startDate: string;
  endDate: string;
}

export type WithStatus<T> = T & { status: EventStatus; isNext: boolean };

/**
 * Attaches status to each item. `isNext` marks the soonest upcoming item(s);
 * several items starting on the same day are all "next".
 */
export function withStatus<T extends Dated>(items: readonly T[], today: string): WithStatus<T>[] {
  const result = items.map((item) => ({
    ...item,
    status: deriveStatus(item.startDate, item.endDate, today),
    isNext: false,
  }));
  const nextStart = result
    .filter((i) => i.status === 'upcoming')
    .map((i) => i.startDate)
    .sort()[0];
  if (nextStart) {
    for (const item of result) {
      if (item.status === 'upcoming' && item.startDate === nextStart) item.isNext = true;
    }
  }
  return result;
}

const STATUS_ORDER: Record<EventStatus, number> = { ongoing: 0, upcoming: 1, past: 2 };

/**
 * Ongoing first (ending soonest first), then upcoming (soonest first),
 * then past (most recent first).
 */
export function compareByStatus<T extends Dated & { status: EventStatus }>(a: T, b: T): number {
  const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
  if (byStatus !== 0) return byStatus;
  if (a.status === 'ongoing') return a.endDate.localeCompare(b.endDate);
  if (a.status === 'upcoming') return a.startDate.localeCompare(b.startDate);
  return b.endDate.localeCompare(a.endDate);
}
