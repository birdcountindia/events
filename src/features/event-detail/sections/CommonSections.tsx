import type { BCIEvent } from '@/api/types';
import { OrganizerNotes } from '@/components/report/OrganizerNotes';
import { PartnerGrid } from '@/components/report/PartnerGrid';
import { TrendsPanel } from '@/components/report/TrendsPanel';
import { DownloadPanel } from '@/components/data/DownloadPanel';
import { Skeleton } from '@/components/ui/Skeleton';
import { Section, WithResults, type ResultsQuery } from './Section';

export function StoriesSection({ query }: { query: ResultsQuery }) {
  return (
    <Section
      id="stories"
      title="Stories from the count"
      description="Notes and summaries from the organisers."
    >
      <WithResults query={query} skeleton={<Skeleton className="h-40 w-full" />}>
        {(results) => <OrganizerNotes notes={results.notes} />}
      </WithResults>
    </Section>
  );
}

export function LookingBackSection({
  event,
  query,
  title = 'Looking back',
}: {
  event: BCIEvent;
  query: ResultsQuery;
  title?: string;
}) {
  return (
    <Section id="trends" title={title} description="How this count has grown, edition by edition.">
      <WithResults query={query} skeleton={<Skeleton className="h-64 w-full" />}>
        {(results) => <TrendsPanel history={results.history} year={event.year} />}
      </WithResults>
    </Section>
  );
}

export function ExploreDataSection({ event, query }: { event: BCIEvent; query: ResultsQuery }) {
  return (
    <Section
      id="explore-data"
      title="Explore the data"
      description="Download this count’s figures. Files are generated in your browser."
    >
      <WithResults query={query} skeleton={<Skeleton className="h-28 w-full" />}>
        {(results) => <DownloadPanel event={event} results={results} />}
      </WithResults>
    </Section>
  );
}

export function PartnersSection({ event }: { event: BCIEvent }) {
  return (
    <Section
      id="partners"
      title="Partners and collaborators"
      description="Organisations associated with this event."
    >
      <PartnerGrid partners={event.partners} />
    </Section>
  );
}
