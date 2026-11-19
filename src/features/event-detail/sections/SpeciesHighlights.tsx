import { Link } from 'react-router-dom';
import type { BCIEvent, EventResults, SpeciesSummary } from '@/api/types';
import { useSpecies } from '@/hooks/queries';
import { ArrowRight } from '@/components/icons';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { SpeciesTile } from '@/components/species/SpeciesTile';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { tileCredits } from '@/content/speciesPhotos';
import { PhotoGallery } from '@/components/report/PhotoGallery';
import { highPrioritySpecies, withCatalogueStatus } from '@/lib/prioritySpecies';
import { soibLogo, type ConservationLogo } from '@/content/conservationLogos';
import { ConservationBadge } from '@/components/species/ConservationBadge';
import { Section, WithResults, type ResultsQuery } from './Section';

/** Photos per group. */
const SHOWN = 5;

/**
 * "What did they find?": pictures of the top 5 most common species and the top
 * 5 (most reported) species classed as High priority in State of India's Birds.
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
      <Group id="common-species" title="Top 5 most common species" species={common} />

      {isPending ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        priority.length > 0 && (
          <Group
            id="priority-species"
            title="Top 5 species with SoIB priority"
            logo={soibLogo('High')}
            species={priorityShown}
            badge={(s) => (s.status?.endemicToIndia ? 'Endemic to India' : null)}
          />
        )
      )}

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

function GroupHeading({
  id,
  title,
  logo,
}: {
  id: string;
  title: string;
  logo?: ConservationLogo | null;
}) {
  return (
    <h3 id={id} className="mb-4 flex items-center gap-2.5 font-display text-xl">
      <ConservationBadge logo={logo ?? null} size="lg" />
      {title}
    </h3>
  );
}

function Group({
  id,
  title,
  species,
  badge,
  logo,
}: {
  id: string;
  title: string;
  species: SpeciesSummary[];
  badge?: (s: SpeciesSummary) => string | null;
  /** Shown before the title: the SoIB level every species in the group has. */
  logo?: ConservationLogo | null;
}) {
  return (
    <section aria-labelledby={`${id}-title`} id={id}>
      <GroupHeading id={`${id}-title`} title={title} logo={logo} />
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
