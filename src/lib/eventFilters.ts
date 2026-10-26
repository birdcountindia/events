import type { BCIEvent, EventCategory } from '@/api/types';
import { matchesQuery } from '@/api/client';
import { COUNTRIES, stateName } from '@/api/reference/states';
import { monthsInRange } from './format';
import type { EventStatus, WithStatus } from './status';

export type StatusFilter = 'all' | EventStatus;
export type CategoryFilter = 'all' | EventCategory;
export type ViewMode = 'list' | 'grid' | 'calendar';

export interface EventFilterState {
  q: string;
  type: CategoryFilter;
  month: number | 'all'; // 0-11
  status: StatusFilter;
  view: ViewMode;
}

export const DEFAULT_FILTERS: EventFilterState = {
  q: '',
  type: 'all',
  month: 'all',
  status: 'all',
  view: 'list',
};

const CATEGORIES: CategoryFilter[] = ['all', 'main', 'regional', 'partner'];
const STATUSES: StatusFilter[] = ['all', 'ongoing', 'upcoming', 'past'];

/** Reads filters from the URL. Unknown or malformed values fall back to defaults. */
export function parseFilters(params: URLSearchParams): EventFilterState {
  const type = params.get('type') as CategoryFilter | null;
  const status = params.get('status') as StatusFilter | null;
  const monthRaw = params.get('month');
  const month = monthRaw !== null && /^(0?\d|1[01])$/.test(monthRaw) ? Number(monthRaw) : 'all';
  return {
    q: (params.get('q') ?? '').slice(0, 100),
    type: type && CATEGORIES.includes(type) ? type : 'all',
    month,
    status: status && STATUSES.includes(status) ? status : 'all',
    view: (['grid', 'calendar'] as const).find((v) => v === params.get('view')) ?? 'list',
  };
}

/** Writes only non-default values, so shared links stay short. */
export function serializeFilters(filters: EventFilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.type !== 'all') params.set('type', filters.type);
  if (filters.month !== 'all') params.set('month', String(filters.month));
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.view !== 'list') params.set('view', filters.view);
  return params;
}

export function hasActiveFilters(filters: EventFilterState): boolean {
  return (
    Boolean(filters.q.trim()) ||
    filters.type !== 'all' ||
    filters.month !== 'all' ||
    filters.status !== 'all'
  );
}

/** Text an event can be found by: names, audience, tagline, and where it happens. */
function searchableText(event: BCIEvent): string[] {
  return [
    event.name,
    event.shortName,
    event.audience,
    event.tagline,
    event.scope.stateCode ? stateName(event.scope.stateCode, '') : undefined,
    ...(event.scope.countries ?? []).map((c) => COUNTRIES[c]),
  ].filter((v): v is string => Boolean(v));
}

export function filterEvents<T extends WithStatus<BCIEvent>>(
  events: T[],
  filters: EventFilterState,
): T[] {
  return events.filter((e) => {
    if (filters.type !== 'all' && e.category !== filters.type) return false;
    if (filters.status !== 'all' && e.status !== filters.status) return false;
    if (filters.month !== 'all' && !monthsInRange(e.startDate, e.endDate).includes(filters.month))
      return false;
    return matchesQuery(filters.q, ...searchableText(e));
  });
}
