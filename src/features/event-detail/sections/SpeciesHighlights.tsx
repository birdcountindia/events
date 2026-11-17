import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { BCIEvent, EventResults, SpeciesSummary } from '@/api/types';
import { useSpecies } from '@/hooks/queries';
import { ArrowRight } from '@/components/icons';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { SpeciesTile } from '@/components/species/SpeciesTile';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { tileCredits } from '@/content/speciesPhotos';
import { PhotoGallery } from '@/components/report/PhotoGallery';
import { highPrioritySpecies, withCatalogueStatus } from '@/lib/prioritySpecies';
import { Section, WithResults, type ResultsQuery } from './Section';

/** Photos per group. */
const SHOWN = 5;

/**
 * "What did they find?": photos of the five most common species and of the
 * five most reported High-priority species (State of India's Birds), with the
 * rest of the priority species listed by name.
 */
export function SpeciesHighlights({ event, query }: { event: BCIEvent; query: ResultsQuery }) {
  return (
    <Section
      id="species"
      title="What did they find?"
      description="The most commonly reported species, and the conservation-priority species recorded."
      aside={
        <Link
          to={`/events/${event.slug}/results#species-highlights`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
        >
          All species <ArrowRight className="size-4" />
        </Link>
      }
    >
      <WithResults query={query} skeleton={<Skeleton className="h-48 w-full" />}>
        {(results) =>
          results.topSpecies.length === 0 ? (
            <EmptyState compact title="No species list">
              The outputs for this count don’t include a species list.
            </EmptyState>
          ) : (
            <SpeciesGroups results={results} />
          )
        }
      </WithResults>
    </Section>
  );
}

function SpeciesGroups({ results }: { results: EventResults }) {
  const { data: catalogue, isPending } = useSpecies();
  const top = results.topSpecies.slice(0, SHOWN);
  // With their SoIB status, so tiles link to SoIB factsheets where there is one.
  const common = catalogue ? withCatalogueStatus(top, catalogue) : top;
  const priority = catalogue ? highPrioritySpecies(results.topSpecies, catalogue) : [];
  const priorityShown = priority.slice(0, SHOWN);

  return (
    <div className="space-y-10">
      <Group
        id="common-species"
        title="Most common species"
        note="The five species reported on the highest share of checklists."
        species={common}
      />

      <div>
        {isPending ? (
          <Skeleton className="h-48 w-full" />
        ) : priority.length === 0 ? (
          <>
            <GroupHeading id="priority-species-title" title="SoIB High-priority species" />
            <p className="text-sm text-muted">
              None of the species reported are classed as High priority in the State of India’s
              Birds 2023 report.
            </p>
          </>
        ) : (
          <>
            <Group
              id="priority-species"
              title="SoIB High-priority species"
              note={
                <>
                  {priority.length} species reported in this count are classed as High priority for
                  conservation in{' '}
                  <ExternalLink href="https://stateofindiasbirds.in/">
                    State of India’s Birds 2023
                  </ExternalLink>
                  .{' '}
                  {priority.length > SHOWN
                    ? 'The five most reported:'
                    : priority.length === 1
                      ? 'It is:'
                      : 'They are:'}
                </>
              }
              species={priorityShown}
              badge={(s) => (s.status?.endemicToIndia ? 'Endemic to India' : null)}
            />
            {priority.length > SHOWN && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold">
                  Also recorded ({priority.length - SHOWN}):
                </p>
                <ul className="flex flex-wrap gap-2">
                  {priority.slice(SHOWN).map((s) => (
                    <li
                      key={s.code}
                      className="border border-hairline bg-surface-2 px-2 py-1 text-sm"
                    >
                      {s.commonName}
                      {s.status?.endemicToIndia && (
                        <span className="ml-1.5 text-[0.65rem] font-bold tracking-wide text-muted uppercase">
                          Endemic
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      <PhotoRights credits={tileCredits([...common, ...priorityShown])} className="-mt-4" />

      {results.gallery.length > 0 && (
        <div>
          <h3 className="mb-4 font-display text-xl">From the gallery</h3>
          <PhotoGallery photos={results.gallery} limit={4} />
        </div>
      )}
    </div>
  );
}

function GroupHeading({ id, title }: { id: string; title: string }) {
  return (
    <h3 id={id} className="mb-1 font-display text-xl">
      {title}
    </h3>
  );
}

function Group({
  id,
  title,
  note,
  species,
  badge,
}: {
  id: string;
  title: string;
  note: ReactNode;
  species: SpeciesSummary[];
  badge?: (s: SpeciesSummary) => string | null;
}) {
  return (
    <section aria-labelledby={`${id}-title`} id={id}>
      <GroupHeading id={`${id}-title`} title={title} />
      <p className="mb-4 text-sm text-muted">{note}</p>
      <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {species.map((sp) => (
          <li key={sp.code}>
            <SpeciesTile species={sp} badge={badge?.(sp)} />
          </li>
        ))}
      </ol>
    </section>
  );
}
