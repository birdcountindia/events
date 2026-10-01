import type { BCIEvent, EventResults, RegionStat, SpeciesSummary, StatKey } from '@/api/types';
import { INDIA_STATES, stateById, COUNTRIES, type BroadRegion } from '@/api/reference/states';
import { normalizeCampusRows } from '@/api/normalize';
import { buildCampusSheet } from './campusSheet';
import { SERIES_HISTORY } from './history';
import { DISTRICTS, STATE_WEIGHTS } from './regions';
import { MOCK_SPECIES, type MockSpecies } from './species';
import { GALLERY, NOTES } from './stories';
import { seededRandom } from './random';

const statValue = (event: BCIEvent, key: StatKey) =>
  event.stats.find((s) => s.key === key)?.value ?? null;

/** Spreads `total` over weighted items with seeded jitter. Totals deliberately don't sum exactly. */
function distribute<T extends { weight: number }>(
  items: T[],
  total: number,
  rand: () => number,
): { item: T; share: number; value: number }[] {
  const jittered = items.map((item) => ({ item, w: item.weight * (0.65 + rand() * 0.7) }));
  const sum = jittered.reduce((acc, j) => acc + j.w, 0) || 1;
  return jittered.map(({ item, w }) => ({
    item,
    share: w / sum,
    value: Math.max(1, Math.round((w / sum) * total * 0.985)),
  }));
}

function regionStats(
  parts: { id: string; name: string; share: number; value: number }[],
  totalSpecies: number | null,
  rand: () => number,
): RegionStat[] {
  return parts.map((p) => ({
    id: p.id,
    name: p.name,
    checklists: p.value,
    species:
      totalSpecies === null
        ? null
        : Math.min(
            totalSpecies,
            Math.round(totalSpecies * Math.min(0.92, 0.1 + Math.pow(p.share, 0.42))),
          ),
    eBirders: Math.max(1, Math.round(p.value / (5 + rand() * 7))),
  }));
}

function buildRegions(event: BCIEvent, rand: () => number): EventResults['regions'] {
  const checklists = statValue(event, 'checklists');
  const species = statValue(event, 'species');
  if (!checklists) return [];

  if (event.layoutType === 'multi-country') {
    const countries = (event.scope.countries ?? []).map((id, i) => ({
      id,
      name: COUNTRIES[id] ?? id,
      weight: [7, 2, 1][i] ?? 1,
    }));
    return regionStats(
      distribute(countries, checklists, rand).map((d) => ({
        ...d.item,
        share: d.share,
        value: d.value,
      })),
      species,
      rand,
    );
  }

  if (event.scope.level === 'state' && event.scope.stateCode) {
    const all = DISTRICTS[event.scope.stateCode] ?? [];
    // Live events: only the districts reported so far have data.
    const reporting = statValue(event, 'districts') ?? all.length;
    const withData = all.slice(0, Math.min(all.length, reporting));
    const stats = regionStats(
      distribute(withData, checklists, rand).map((d) => ({
        ...d.item,
        share: d.share,
        value: d.value,
      })),
      species,
      rand,
    );
    const missing = all.slice(withData.length).map<RegionStat>((dist) => ({
      id: dist.id,
      name: dist.name,
      checklists: null,
      species: null,
      eBirders: null,
    }));
    return [...stats, ...missing];
  }

  const states = INDIA_STATES.map((s) => ({
    id: s.id,
    name: s.name,
    weight: STATE_WEIGHTS[s.id] ?? 0.3,
  }));
  return regionStats(
    distribute(states, checklists, rand).map((d) => ({
      ...d.item,
      share: d.share,
      value: d.value,
    })),
    species,
    rand,
  ).map((r) => ({ ...r, districtsCovered: Math.max(1, Math.round((r.checklists ?? 0) / 90)) }));
}

function relevant(sp: MockSpecies, regions: BroadRegion[] | null): boolean {
  if (!sp.regions || !regions) return true;
  return sp.regions.some((r) => regions.includes(r as BroadRegion));
}

function scopeRegions(event: BCIEvent): BroadRegion[] | null {
  if (event.layoutType === 'multi-country') return ['Himalaya'];
  const state = stateById(event.scope.stateCode);
  return state ? [state.region] : null;
}

function buildTopSpecies(event: BCIEvent, rand: () => number, limit = 30): SpeciesSummary[] {
  const checklists = statValue(event, 'checklists');
  if (!checklists) return [];
  const regions = scopeRegions(event);
  return MOCK_SPECIES.filter((sp) => relevant(sp, regions))
    .map((sp) => {
      const count = Math.round(checklists * sp.commonness * (0.7 + rand() * 0.6));
      return {
        code: sp.code,
        commonName: sp.commonName,
        scientificName: sp.scientificName,
        checklists: count,
        frequency: Math.round((count / checklists) * 1000) / 10,
        image: {
          src: sp.photo,
          alt: sp.commonName,
          placeholder: { silhouette: sp.silhouette, tone: sp.tone },
        },
      };
    })
    .sort((a, b) => (b.checklists ?? 0) - (a.checklists ?? 0))
    .slice(0, limit);
}

const BROAD_REGIONS: BroadRegion[] = [
  'North',
  'South',
  'East',
  'West',
  'Central',
  'Himalaya',
  'Andaman and Nicobar Islands',
];

function buildSpeciesByRegion(rand: () => number): EventResults['speciesByRegion'] {
  return BROAD_REGIONS.map((region) => ({
    region,
    species: MOCK_SPECIES.filter((sp) => !sp.regions || sp.regions.includes(region))
      .map((sp) => ({ name: sp.commonName, score: sp.commonness * (0.6 + rand() * 0.8) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((x) => x.name),
  }));
}

const CAVEATS: Partial<Record<EventResults['dataStage'], string>> = {
  live: 'Live figures, refreshed from eBird every few hours while the count is on.',
  preliminary:
    'Preliminary figures. Numbers may be revised when final results are published, and regional totals may not add up exactly to the headline numbers.',
};

export function buildEventResults(event: BCIEvent): EventResults {
  const rand = seededRandom(event.slug);
  const history = SERIES_HISTORY[event.seriesId] ?? [];
  const regions = buildRegions(event, rand);
  const national = event.scope.level === 'national';
  return {
    slug: event.slug,
    dataStage: event.dataStage,
    asOf: event.lastUpdated ?? null,
    source: 'mock',
    kpis: event.stats,
    previousYear: history.find((p) => p.year === event.year - 1) ?? null,
    history,
    regions,
    regionLevel:
      event.layoutType === 'multi-country'
        ? 'country'
        : event.scope.level === 'state'
          ? 'district'
          : 'state',
    campuses: event.seriesId === 'cbc' ? normalizeCampusRows(buildCampusSheet()) : [],
    topSpecies: buildTopSpecies(event, rand),
    speciesByRegion:
      national && event.dataStage === 'final' ? buildSpeciesByRegion(rand) : undefined,
    notes: NOTES[event.slug] ?? [],
    gallery: GALLERY[event.slug] ?? [],
    caveat: CAVEATS[event.dataStage],
  };
}
