import type { BCIEvent } from '@/api/types';
import type { WithStatus } from './status';

type E = WithStatus<BCIEvent>;

const checklists = (e: E) => e.stats.find((s) => s.key === 'checklists')?.value ?? 0;

/**
 * Picks featured cards for the home page: one happening now (the busiest),
 * the next upcoming one, and the most recently completed one. Sub-events are
 * skipped (their parent represents them). Missing slots are filled from the
 * remaining events, so there are always up to `count` cards and no duplicates.
 * Expects `events` sorted with compareByStatus.
 */
export function pickFeatured(events: E[], count = 3): E[] {
  const pool = events.filter((e) => !e.parentSlug || e.layoutType !== 'state-district-map');
  const ongoing = [...pool.filter((e) => e.status === 'ongoing')].sort(
    (a, b) => checklists(b) - checklists(a),
  )[0];
  const next = pool.find((e) => e.status === 'upcoming');
  const recent = pool.find((e) => e.status === 'past' && e.dataStage !== 'none');

  const picked: E[] = [];
  for (const e of [ongoing, next, recent]) if (e && !picked.includes(e)) picked.push(e);
  for (const e of pool) {
    if (picked.length >= count) break;
    if (!picked.includes(e)) picked.push(e);
  }
  return picked.slice(0, count);
}
