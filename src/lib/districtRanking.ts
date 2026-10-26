import type { DistrictStat } from '@/api/types';

export type DistrictMetric = 'checklists' | 'species' | 'eBirders';

export interface RankedDistrict extends DistrictStat {
  rank: number;
}

/**
 * Districts with a figure above zero, highest first. Equal figures share a
 * rank (1, 2, 2, 4). Districts with no figure or 0 aren't ranked.
 */
export function rankDistricts(districts: DistrictStat[], metric: DistrictMetric): RankedDistrict[] {
  const sorted = districts
    .filter((d) => (d[metric] ?? 0) > 0)
    .sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0) || a.name.localeCompare(b.name));
  return sorted.map((d, i) => {
    let rank = i + 1;
    while (rank > 1 && sorted[rank - 2]![metric] === d[metric]) rank -= 1;
    return { ...d, rank };
  });
}
