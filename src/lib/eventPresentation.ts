import { COUNTRIES, stateName } from '@/api/reference/states';
import type { BCIEvent, DataStage, StatItem } from '@/api/types';
import type { ButtonVariant } from '@/components/ui/buttonStyles';
import type { EventStatus } from './status';

export interface EventCta {
  label: string;
  to: string;
  variant: ButtonVariant;
}

/**
 * Card call to action, from date status and data stage (mockup wording):
 * upcoming → Learn more · ongoing → View results · completed → View report.
 */
export function eventCta(
  event: Pick<BCIEvent, 'slug' | 'dataStage'>,
  status: EventStatus,
): EventCta {
  const detail = `/events/${event.slug}`;
  const results = `${detail}/results`;
  if (status === 'upcoming' || event.dataStage === 'none') {
    return { label: 'Learn more', to: detail, variant: 'alt' };
  }
  if (status === 'ongoing' || event.dataStage === 'live') {
    return { label: 'View results', to: results, variant: 'dark' };
  }
  return {
    label: event.dataStage === 'final' ? 'View report' : 'View results',
    to: results,
    variant: 'dark',
  };
}

export const DATA_STAGE_LABEL: Record<DataStage, string> = {
  none: 'Results not yet available',
  live: 'Live summary',
  preliminary: 'Preliminary results',
  final: 'Final results',
};

/** The first `count` stats, for compact displays. */
export function headlineStats(stats: StatItem[], count = 3): StatItem[] {
  return stats.slice(0, count);
}

export function displayName(event: Pick<BCIEvent, 'name' | 'shortName'>, short = false): string {
  return short ? (event.shortName ?? event.name) : event.name;
}

/** Where an event happens, for compact display: "Across India", "Kerala", "India · Nepal · Bhutan". */
export function eventLocation(event: Pick<BCIEvent, 'scope'>): string {
  const { level, stateCode, countries } = event.scope;
  if (level === 'multi-country') return (countries ?? []).map((c) => COUNTRIES[c] ?? c).join(' · ');
  if (level === 'state') return stateName(stateCode, 'India');
  return 'Across India';
}
