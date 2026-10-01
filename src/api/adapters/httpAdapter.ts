import type { BCIEvent, EventResults, HomeSummary, Partner, SpeciesSummary } from '../types';
import { DataSourceError, type DataAdapter } from './DataAdapter';

/**
 * Production adapter: talks to the BCI backend, which merges EPE DB, eBird and
 * Google Sheets and returns domain-shaped JSON (docs/BACKEND_CONTRACT.md).
 * Enabled with VITE_DATA_SOURCE=api. Holds no credentials.
 */
export function createHttpAdapter(baseUrl: string): DataAdapter {
  const root = baseUrl.replace(/\/$/, '');

  async function get<T>(path: string, { allow404 = false } = {}): Promise<T | null> {
    const response = await fetch(`${root}${path}`, { headers: { Accept: 'application/json' } });
    if (allow404 && response.status === 404) return null;
    if (!response.ok) throw new DataSourceError(`Request failed: ${path}`, response.status);
    return (await response.json()) as T;
  }

  const required = async <T>(path: string): Promise<T> => {
    const data = await get<T>(path);
    if (data === null) throw new DataSourceError(`Empty response: ${path}`);
    return data;
  };

  return {
    id: 'api',
    listEvents: () => required<BCIEvent[]>('/events'),
    getEvent: (slug) => get<BCIEvent>(`/events/${encodeURIComponent(slug)}`, { allow404: true }),
    getEventResults: (slug) =>
      get<EventResults>(`/events/${encodeURIComponent(slug)}/results`, { allow404: true }),
    getHomeSummary: () => required<HomeSummary>('/summary'),
    listSpecies: () => required<SpeciesSummary[]>('/species'),
    listPartners: () => required<Partner[]>('/partners'),
  };
}
