import type {
  BCIEvent,
  EventResults,
  HomeSummary,
  Partner,
  RegionStat,
  SpeciesSummary,
} from '../types';
import { MOCK_EVENTS } from '@/mocks/events';
import { SERIES_HISTORY } from '@/mocks/history';
import { buildEventResults } from '@/mocks/results';
import { MOCK_SPECIES } from '@/mocks/species';
import { stateName } from '../reference/states';
import { DataSourceError, type DataAdapter } from './DataAdapter';

/**
 * Default adapter: realistic in-memory data with simulated network latency
 * (300–700 ms) so loading states are visible.
 *
 * Demo switches (URL query parameters, mock adapter only):
 *   ?mockFail=1   every request fails, to preview error states
 *   ?mockSlow=1   requests take ~3 s, to preview skeletons
 */
const MIN_LATENCY = 300;
const MAX_LATENCY = 700;

function flags() {
  if (typeof window === 'undefined') return { fail: false, slow: false };
  const params = new URLSearchParams(window.location.search);
  return { fail: params.has('mockFail'), slow: params.has('mockSlow') };
}

function latency(): number {
  const fixed = import.meta.env.VITE_MOCK_LATENCY;
  if (fixed !== undefined && fixed !== '') return Number(fixed) || 0;
  if (import.meta.env.MODE === 'test') return 0;
  return flags().slow ? 3000 : MIN_LATENCY + Math.random() * (MAX_LATENCY - MIN_LATENCY);
}

async function respond<T>(produce: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, latency()));
  if (flags().fail) throw new DataSourceError('Mock data source is simulating an outage.', 503);
  // structuredClone: callers can never mutate the shared mock data.
  return structuredClone(produce());
}

const resultsCache = new Map<string, EventResults>();
function resultsFor(event: BCIEvent): EventResults {
  let results = resultsCache.get(event.slug);
  if (!results) {
    results = buildEventResults(event);
    resultsCache.set(event.slug, results);
  }
  return results;
}

/** Unique species recorded across all BCI events (would come from EPE). */
const ALL_TIME_SPECIES = 1163;

function buildHomeSummary(): HomeSummary {
  const statSum = (key: 'eBirders' | 'checklists') =>
    MOCK_EVENTS.filter((e) => !e.parentSlug).reduce(
      (acc, e) => acc + (e.stats.find((s) => s.key === key)?.value ?? 0),
      0,
    );

  const years = new Map<number, number>();
  for (const series of Object.keys(SERIES_HISTORY)) {
    if (series.startsWith('bihu-')) continue; // sub-events are already in the bihu total
    for (const point of SERIES_HISTORY[series] ?? []) {
      if (point.eBirders !== null)
        years.set(point.year, (years.get(point.year) ?? 0) + point.eBirders);
    }
  }
  const latestYear = Math.max(...years.keys());
  const participationByYear = [...years.entries()]
    .filter(([year]) => year > latestYear - 6)
    .sort(([a], [b]) => a - b)
    .map(([year, eBirders]) => ({ year, eBirders }));

  const speciesTotals = new Map<string, SpeciesSummary>();
  const density = new Map<string, RegionStat>();
  for (const event of MOCK_EVENTS.filter((e) => !e.parentSlug || e.seriesId.startsWith('bihu-'))) {
    if (event.layoutType === 'parent-with-subevents') continue;
    const results = resultsFor(event);
    for (const sp of results.topSpecies) {
      const current = speciesTotals.get(sp.code);
      speciesTotals.set(sp.code, {
        ...sp,
        frequency: null,
        checklists: (current?.checklists ?? 0) + (sp.checklists ?? 0),
      });
    }
    const addToState = (id: string, name: string, r: RegionStat) => {
      const current = density.get(id) ?? { id, name, checklists: 0, species: null, eBirders: 0 };
      current.checklists = (current.checklists ?? 0) + (r.checklists ?? 0);
      current.eBirders = (current.eBirders ?? 0) + (r.eBirders ?? 0);
      density.set(id, current);
    };
    if (results.regionLevel === 'state') {
      results.regions.forEach((r) => addToState(r.id, r.name, r));
    } else if (results.regionLevel === 'district' && event.scope.stateCode) {
      const total = results.regions.reduce<RegionStat>(
        (acc, r) => ({
          ...acc,
          checklists: (acc.checklists ?? 0) + (r.checklists ?? 0),
          eBirders: (acc.eBirders ?? 0) + (r.eBirders ?? 0),
        }),
        { id: event.scope.stateCode, name: '', checklists: 0, species: null, eBirders: 0 },
      );
      addToState(event.scope.stateCode, stateName(event.scope.stateCode), total);
    }
  }

  return {
    totals: {
      events: MOCK_EVENTS.length,
      eBirders: statSum('eBirders'),
      species: ALL_TIME_SPECIES,
      checklists: statSum('checklists'),
    },
    participationByYear,
    topSpecies: [...speciesTotals.values()]
      .sort((a, b) => (b.checklists ?? 0) - (a.checklists ?? 0))
      .slice(0, 5),
    stateDensity: [...density.values()],
    asOf: '2026-10-01T07:30:00+05:30',
  };
}

export const mockAdapter: DataAdapter = {
  id: 'mock',
  listEvents: () => respond(() => MOCK_EVENTS),
  getEvent: (slug) => respond(() => MOCK_EVENTS.find((e) => e.slug === slug) ?? null),
  getEventResults: (slug) =>
    respond(() => {
      const event = MOCK_EVENTS.find((e) => e.slug === slug);
      return event ? resultsFor(event) : null;
    }),
  getHomeSummary: () => respond(buildHomeSummary),
  listSpecies: () =>
    respond(() => {
      const counts = new Map<string, number>();
      for (const event of MOCK_EVENTS) {
        for (const sp of resultsFor(event).topSpecies) {
          counts.set(sp.code, (counts.get(sp.code) ?? 0) + (sp.checklists ?? 0));
        }
      }
      return MOCK_SPECIES.map<SpeciesSummary>((sp) => ({
        code: sp.code,
        commonName: sp.commonName,
        scientificName: sp.scientificName,
        checklists: counts.get(sp.code) ?? null,
        image: {
          src: sp.photo,
          alt: sp.commonName,
          placeholder: { silhouette: sp.silhouette, tone: sp.tone },
        },
      }));
    }),
  listPartners: () =>
    respond(() => {
      const seen = new Map<string, Partner>();
      for (const e of MOCK_EVENTS) for (const p of e.partners) seen.set(p.id, p);
      return [...seen.values()];
    }),
};
