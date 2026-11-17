import { Link } from 'react-router-dom';
import type { BCIEvent } from '@/api/types';
import { ArrowRight } from '@/components/icons';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { SpeciesTile } from '@/components/species/SpeciesTile';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { tileCredits } from '@/content/speciesPhotos';
import { PhotoGallery } from '@/components/report/PhotoGallery';
import { NotableSpeciesList } from '@/components/report/NotableSpeciesList';
import { Section, WithResults, type ResultsQuery } from './Section';

/** "What did they find?": the most frequently reported species and flagged species. */
export function SpeciesHighlights({ event, query }: { event: BCIEvent; query: ResultsQuery }) {
  return (
    <Section
      id="species"
      title="What did they find?"
      description="The species reported on the highest share of checklists."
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
            <div className="space-y-10">
              <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {results.topSpecies.slice(0, 10).map((sp) => (
                  <li key={sp.code}>
                    <SpeciesTile species={sp} />
                  </li>
                ))}
              </ol>
              <PhotoRights
                credits={tileCredits(results.topSpecies.slice(0, 10))}
                className="-mt-7"
              />
              <NotableSpeciesList species={results.notableSpecies} />
              {results.gallery.length > 0 && (
                <div>
                  <h3 className="mb-4 font-display text-xl">From the gallery</h3>
                  <PhotoGallery photos={results.gallery} limit={4} />
                </div>
              )}
            </div>
          )
        }
      </WithResults>
    </Section>
  );
}
