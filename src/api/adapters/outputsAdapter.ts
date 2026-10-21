import type { BCIEvent, EventResults, HomeSummary, SpeciesSummary } from '../types';
import { DataSourceError, type DataAdapter } from './DataAdapter';

/**
 * Default adapter: the BCI analysis pipeline's outputs, turned into static
 * JSON by `npm run data` (scripts/bci-data/build.mjs) and served from
 * /data/bci/. No values are filled in here; what the files say is what the
 * dashboard shows.
 */
export function createOutputsAdapter(baseUrl = `${import.meta.env.BASE_URL}data/bci`): DataAdapter {
  const root = baseUrl.replace(/\/$/, '');
  const cache = new Map<string, Promise<unknown>>();

  function get<T>(path: string, { allow404 = false } = {}): Promise<T | null> {
    const cached = cache.get(path);
    if (cached) return cached as Promise<T | null>;
    const request = fetch(`${root}${path}`, { headers: { Accept: 'application/json' } }).then(
      async (response) => {
        if (allow404 && response.status === 404) return null;
        if (!response.ok) throw new DataSourceError(`Request failed: ${path}`, response.status);
        // Dev servers answer unknown paths with index.html; treat that as "not found".
        if (!response.headers.get('content-type')?.includes('json')) {
          if (allow404) return null;
          throw new DataSourceError(`Not JSON: ${path}`, response.status);
        }
        return (await response.json()) as T;
      },
    );
    cache.set(path, request);
    request.catch(() => cache.delete(path)); // allow a retry after a failure
    return request;
  }

  const required = async <T>(path: string): Promise<T> => {
    const data = await get<T>(path);
    if (data === null) throw new DataSourceError(`Empty response: ${path}`);
    return data;
  };

  return {
    id: 'outputs',
    listEvents: () => required<BCIEvent[]>('/events.json'),
    getEvent: async (slug) =>
      (await required<BCIEvent[]>('/events.json')).find((e) => e.slug === slug) ?? null,
    getEventResults: async (slug) => {
      const events = await required<BCIEvent[]>('/events.json');
      const event = events.find((e) => e.slug === slug);
      if (!event || event.hasResults === false) return null;
      return get<EventResults>(`/results/${encodeURIComponent(slug)}.json`, { allow404: true });
    },
    getHomeSummary: () => required<HomeSummary>('/home.json'),
    listSpecies: () => required<SpeciesSummary[]>('/species.json'),
  };
}
