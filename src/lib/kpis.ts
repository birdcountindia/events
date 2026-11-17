import type { StatItem } from '@/api/types';

/** The three headline numbers on event pages. */
export const PRIMARY_KPIS: StatItem['key'][] = ['eBirders', 'checklists', 'species'];

/**
 * The headline figures (in the order given) and the rest. Counts without the
 * usual headline figures (e.g. Campus Bird Count) lead with their first three.
 */
export function splitKpis(kpis: StatItem[], primary: StatItem['key'][] = PRIMARY_KPIS) {
  const found = primary
    .map((key) => kpis.find((k) => k.key === key))
    .filter((k): k is StatItem => Boolean(k));
  const lead = found.length ? found : kpis.slice(0, 3);
  return { lead, rest: kpis.filter((k) => !lead.includes(k)) };
}
