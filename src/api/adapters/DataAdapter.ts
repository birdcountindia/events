import type { BCIEvent, EventResults, HomeSummary, Partner, SpeciesSummary } from '../types';

/**
 * Contract every data source implements. The UI never talks to an adapter
 * directly: it goes through api/client.ts and the hooks in src/hooks.
 *
 * Implementations must return domain types (see types.ts) and use
 * `normalize.ts` helpers for any raw-shape cleaning.
 */
export interface DataAdapter {
  readonly id: string;
  listEvents(): Promise<BCIEvent[]>;
  /** Resolves to null when the slug is unknown (rendered as a 404). */
  getEvent(slug: string): Promise<BCIEvent | null>;
  /** Resolves to null when the event has no results record. */
  getEventResults(slug: string): Promise<EventResults | null>;
  getHomeSummary(): Promise<HomeSummary>;
  listSpecies(): Promise<SpeciesSummary[]>;
  listPartners(): Promise<Partner[]>;
}

export class DataSourceError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'DataSourceError';
  }
}
