import { describe, expect, it } from 'vitest';
import type { DistrictStat } from '@/api/types';
import { rankDistricts } from './districtRanking';

const d = (name: string, checklists: number | null, species: number | null = 10): DistrictStat => ({
  name,
  state: 'Kerala',
  checklists,
  species,
  eBirders: 1,
});

describe('rankDistricts', () => {
  it('ranks highest first, ties share a rank, zero and missing are left out', () => {
    const ranked = rankDistricts(
      [d('A', 50), d('B', 200), d('C', 50), d('D', 0), d('E', null), d('F', 10)],
      'checklists',
    );
    expect(ranked.map((r) => [r.name, r.rank])).toEqual([
      ['B', 1],
      ['A', 2],
      ['C', 2],
      ['F', 4],
    ]);
  });
});
