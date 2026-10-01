import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { BCIEvent } from '@/api/types';
import { getToday } from '@/lib/dates';
import { compareByStatus, deriveStatus, withStatus, type WithStatus } from '@/lib/status';

/** Query keys in one place so invalidation stays consistent. */
export const queryKeys = {
  events: ['events'] as const,
  event: (slug: string) => ['events', slug] as const,
  results: (slug: string) => ['events', slug, 'results'] as const,
  summary: ['summary'] as const,
  species: ['species'] as const,
  partners: ['partners'] as const,
};

export type EventWithStatus = WithStatus<BCIEvent>;

/** Today's date (IST), stable for the lifetime of the page. */
export function useToday(): string {
  return useMemo(() => getToday(), []);
}

/** All events with derived status, ordered ongoing → upcoming → past. */
export function useEvents() {
  const today = useToday();
  const query = useQuery({ queryKey: queryKeys.events, queryFn: api.listEvents });
  const events = useMemo<EventWithStatus[] | undefined>(
    () => (query.data ? withStatus(query.data, today).sort(compareByStatus) : undefined),
    [query.data, today],
  );
  return { ...query, data: events };
}

/** One event. `data` is null for an unknown slug. */
export function useEvent(slug: string | undefined) {
  const today = useToday();
  const query = useQuery({
    queryKey: queryKeys.event(slug ?? ''),
    queryFn: () => api.getEvent(slug ?? ''),
    enabled: Boolean(slug),
  });
  const event = useMemo(() => {
    if (query.data === undefined) return undefined;
    if (query.data === null) return null;
    return {
      ...query.data,
      status: deriveStatus(query.data.startDate, query.data.endDate, today),
      isNext: false,
    } satisfies EventWithStatus;
  }, [query.data, today]);
  return { ...query, data: event };
}

export function useEventResults(slug: string | undefined, enabled = true) {
  return useQuery({
    queryKey: queryKeys.results(slug ?? ''),
    queryFn: () => api.getEventResults(slug ?? ''),
    enabled: Boolean(slug) && enabled,
  });
}

export function useHomeSummary() {
  return useQuery({ queryKey: queryKeys.summary, queryFn: api.getHomeSummary });
}

export function useSpecies() {
  return useQuery({ queryKey: queryKeys.species, queryFn: api.listSpecies });
}

export function usePartners() {
  return useQuery({ queryKey: queryKeys.partners, queryFn: api.listPartners });
}
