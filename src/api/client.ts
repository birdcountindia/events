/**
 * Single entry point for data. Hooks call `api.*`; nothing else imports an
 * adapter. VITE_DATA_SOURCE picks the source:
 *   outputs (default) → the R pipeline's outputs, built into /data/bci by `npm run data`
 *   api               → the BCI backend at VITE_API_BASE_URL
 */
import type { DataAdapter } from './adapters/DataAdapter';
import { createHttpAdapter } from './adapters/httpAdapter';
import { createOutputsAdapter } from './adapters/outputsAdapter';
import type { BCIEvent, SearchResult, SpeciesSummary } from './types';
import { INDIA_STATES } from './reference/states';
import { cleanText } from './normalize';

let adapterPromise: Promise<DataAdapter> | null = null;

function resolveAdapter(): Promise<DataAdapter> {
  if (!adapterPromise) {
    const source = import.meta.env.VITE_DATA_SOURCE ?? 'outputs';
    adapterPromise = Promise.resolve(
      source === 'api'
        ? createHttpAdapter(import.meta.env.VITE_API_BASE_URL ?? '/api')
        : createOutputsAdapter(),
    );
  }
  return adapterPromise;
}

const call =
  <A extends unknown[], R>(pick: (adapter: DataAdapter) => (...args: A) => Promise<R>) =>
  async (...args: A): Promise<R> =>
    pick(await resolveAdapter())(...args);

export const api = {
  listEvents: call((a) => a.listEvents),
  getEvent: call((a) => a.getEvent),
  getEventResults: call((a) => a.getEventResults),
  getHomeSummary: call((a) => a.getHomeSummary),
  listSpecies: call((a) => a.listSpecies),
};

/** Lowercase, accent- and punctuation-insensitive form used for matching. */
export function searchKey(text: string): string {
  return cleanText(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Every query word must appear somewhere in the haystack. */
export function matchesQuery(query: string, ...fields: (string | undefined | null)[]): boolean {
  const words = searchKey(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;
  const haystack = searchKey(fields.filter(Boolean).join(' '));
  return words.every((w) => haystack.includes(w));
}

/** Global search across events, species and locations (states/UTs). */
export function searchAll(
  query: string,
  events: BCIEvent[],
  species: SpeciesSummary[],
  limitPerKind = 5,
): SearchResult[] {
  if (searchKey(query).length < 2) return [];
  const eventHits = events
    .filter((e) => matchesQuery(query, e.name, e.shortName, e.audience, e.tagline))
    .slice(0, limitPerKind)
    .map<SearchResult>((e) => ({
      kind: 'event',
      id: e.slug,
      label: e.name,
      sublabel: e.audience,
      to: `/events/${e.slug}`,
    }));
  const speciesHits = species
    .filter((s) => matchesQuery(query, s.commonName, s.scientificName))
    .slice(0, limitPerKind)
    .map<SearchResult>((s) => ({
      kind: 'species',
      id: s.code,
      label: s.commonName,
      sublabel: s.scientificName,
      to: `/species?q=${encodeURIComponent(s.commonName)}`,
    }));
  const locationHits = INDIA_STATES.filter((s) => matchesQuery(query, s.name))
    .slice(0, limitPerKind)
    .map<SearchResult>((s) => ({
      kind: 'location',
      id: s.id,
      label: s.name,
      sublabel: s.ut ? 'Union territory' : 'State',
      to: `/events?q=${encodeURIComponent(s.name)}`,
    }));
  return [...eventHits, ...speciesHits, ...locationHits];
}
