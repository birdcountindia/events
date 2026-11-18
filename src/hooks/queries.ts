import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { BCIEvent, EventPhoto, SpeciesTrend } from '@/api/types';
import { getToday } from '@/lib/dates';
import { compareByStatus, deriveStatus, withStatus, type WithStatus } from '@/lib/status';

/** Query keys in one place so invalidation stays consistent. */
export const queryKeys = {
  events: ['events'] as const,
  event: (slug: string) => ['events', slug] as const,
  results: (slug: string) => ['events', slug, 'results'] as const,
  summary: ['summary'] as const,
  species: ['species'] as const,
  eventPhotos: ['event-photos'] as const,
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

/**
 * Photos the event's coordinators picked (public/data/event-photos.json).
 * A missing file means no photos yet, not an error.
 */
export function useEventPhotos(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.eventPhotos,
    queryFn: async (): Promise<Record<string, EventPhoto[]>> => {
      const res = await fetch(`${import.meta.env.BASE_URL}data/event-photos.json`, {
        headers: { Accept: 'application/json' },
      });
      if (res.status === 404) return {};
      if (!res.ok) throw new Error(`event photos: HTTP ${res.status}`);
      const body = (await res.json()) as { events?: Record<string, EventPhoto[]> };
      return body.events ?? {};
    },
    select: (events) => (slug ? (events[slug] ?? []) : []),
    enabled: Boolean(slug),
  });
}

/** Names of an event's participants (public/data/bci/participants/<slug>.json). */
export interface Participants {
  /** Distinct eBird observers in the outputs. */
  observers: number;
  /** Their names, alphabetical; people who asked not to be listed are left out. */
  names: string[];
}

/** An event's participants; null when the outputs have no list for it. */
/** Species frequency per year for an edition (only fetched when `enabled`). */
export function useSpeciesTrend(slug: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['species-trend', slug ?? ''] as const,
    queryFn: async (): Promise<SpeciesTrend | null> => {
      const res = await fetch(`${import.meta.env.BASE_URL}data/bci/species-trends/${slug}.json`, {
        headers: { Accept: 'application/json' },
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`species trend: HTTP ${res.status}`);
      return (await res.json()) as SpeciesTrend;
    },
    enabled: Boolean(slug) && enabled,
    staleTime: Infinity,
  });
}

export function useParticipants(slug: string | undefined) {
  return useQuery({
    queryKey: ['participants', slug ?? ''] as const,
    queryFn: async (): Promise<Participants | null> => {
      const res = await fetch(`${import.meta.env.BASE_URL}data/bci/participants/${slug}.json`, {
        headers: { Accept: 'application/json' },
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`participants: HTTP ${res.status}`);
      return (await res.json()) as Participants;
    },
    enabled: Boolean(slug),
  });
}
