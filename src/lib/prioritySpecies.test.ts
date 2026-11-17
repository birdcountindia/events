import { describe, expect, it } from 'vitest';
import type { SpeciesSummary, SpeciesStatus } from '@/api/types';
import { highPrioritySpecies, withCatalogueStatus } from './prioritySpecies';

const status = (soib: string | null, endemicToIndia = false): SpeciesStatus => ({
  soib,
  iucn: 'Least Concern',
  endemicity: null,
  endemicToIndia,
  endemicToSubcontinent: false,
  endemicToHimalaya: false,
  migratory: 'Resident',
});
const sp = (commonName: string, extra: Partial<SpeciesSummary> = {}): SpeciesSummary => ({
  code: commonName,
  commonName,
  scientificName: '',
  checklists: null,
  ...extra,
});

const catalogue = [
  sp('House Crow', {
    status: status('Low'),
    ebirdCode: 'houcro1',
    scientificName: 'Corvus splendens',
  }),
  sp('Common Tern', { status: status('High') }),
  sp('Nilgiri Pipit', { status: status('High', true) }),
  sp('Sanderling', { status: status('High') }),
  sp('Asian Koel', { status: status(null) }),
];

describe('highPrioritySpecies', () => {
  it('keeps the event’s High-priority species, most reported first', () => {
    const event = [
      sp('House Crow', { frequency: 56 }),
      sp('Nilgiri Pipit', { frequency: 0.4 }),
      sp('Common Tern', { frequency: 3.1 }),
      sp('Asian Koel', { frequency: 20 }),
      sp('Sanderling', { frequency: null }),
      sp('Not in catalogue', { frequency: 9 }),
    ];
    const high = highPrioritySpecies(event, catalogue);
    expect(high.map((s) => s.commonName)).toEqual(['Common Tern', 'Nilgiri Pipit', 'Sanderling']);
    expect(high[1]!.status?.endemicToIndia).toBe(true);
  });

  it('adds the catalogue’s status, scientific name and eBird code', () => {
    const [crow] = withCatalogueStatus([sp(' house crow ', { frequency: 56 })], catalogue);
    expect(crow).toMatchObject({
      status: { soib: 'Low' },
      ebirdCode: 'houcro1',
      scientificName: 'Corvus splendens',
      frequency: 56,
    });
  });
});
