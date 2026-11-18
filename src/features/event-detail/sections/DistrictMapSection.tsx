import { lazy, Suspense } from 'react';
import type { BCIEvent } from '@/api/types';
import { stateName } from '@/api/reference/states';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { HandNote } from '@/components/collage/HandNote';
import { Section, WithResults, type ResultsQuery } from './Section';
import { GeneratedMaps } from './CommonSections';

const RegionMap = lazy(() =>
  import('@/components/maps/RegionMap').then((m) => ({ default: m.RegionMap })),
);

/** State-level events: district map with hover stats, plus data and report links (wireframe 5). */
export function DistrictMapSection({ event, query }: { event: BCIEvent; query: ResultsQuery }) {
  const state = stateName(event.scope.stateCode, 'the state');
  return (
    <Section
      id="where"
      title="Where did people bird?"
      description={`District-level participation across ${state}. Hover over or focus a district for its numbers.`}
    >
      <WithResults query={query} skeleton={<Skeleton className="aspect-[4/3] w-full" />}>
        {(results) =>
          results.regions.length === 0 ? (
            <EmptyState compact title="No district data yet">
              {event.dataStage === 'none'
                ? 'District figures will appear once checklists start coming in.'
                : 'District figures haven’t been compiled yet.'}
            </EmptyState>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
              <Suspense fallback={<Skeleton className="aspect-[4/3] w-full" />}>
                <RegionMap
                  layerKey={event.scope.stateCode ?? ''}
                  regions={results.regions}
                  label={`Map of ${state}, checklists by district`}
                  mapClassName="max-w-[19rem]"
                />
              </Suspense>
              <div className="space-y-5">
                <p className="text-sm text-muted">
                  {results.regions.filter((r) => r.checklists).length} of {results.regions.length}{' '}
                  districts have submitted checklists
                  {event.dataStage === 'live' ? ' so far.' : '.'}
                </p>
                <div className="flex flex-wrap gap-3">
                  <ButtonLink
                    to={`/events/${event.slug}/results#district-rankings`}
                    variant="dark"
                    arrow
                  >
                    Birding data
                  </ButtonLink>
                  <ButtonLink to={`/events/${event.slug}/results`} variant="outline" arrow>
                    Reports
                  </ButtonLink>
                </div>
                <HandNote rotate={-5} className="text-xl">
                  {'district by district,\nlist by list'}
                </HandNote>
              </div>
            </div>
          )
        }
      </WithResults>
      <GeneratedMaps query={query} />
    </Section>
  );
}
