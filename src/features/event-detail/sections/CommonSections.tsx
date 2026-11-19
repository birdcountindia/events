import type { BCIEvent, OutputAsset } from '@/api/types';
import { DailyFigures } from '@/components/report/DailyFigures';
import { OutputVisuals } from '@/components/report/OutputVisuals';
import { DistrictRankings } from '@/components/report/DistrictRankings';
import { OrganizerNotes } from '@/components/report/OrganizerNotes';
import { PartnersAndCollaborators } from '@/components/report/PartnersAndCollaborators';
import { eventPartnerLogos } from '@/content/eventPartners';
import { TrendsPanel } from '@/components/report/TrendsPanel';
import { AnalysisCharts } from '@/components/report/AnalysisCharts';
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
  title = 'eBirding over the years',
}: {
  event: BCIEvent;
  query: ResultsQuery;
  title?: string;
}) {
  return (
    <Section id="trends" title={title} description="How this count has grown, edition by edition.">
      <WithResults query={query} skeleton={<Skeleton className="h-64 w-full" />}>
        {(results) => (
          <div className="space-y-10">
            <TrendsPanel history={results.history} year={event.year} />
            <AnalysisCharts
              slug={event.slug}
              history={results.history}
              year={event.year}
              hasSpeciesTrend={results.hasSpeciesTrend}
            />
          </div>
        )}
      </WithResults>
    </Section>
  );
}

/** Day-by-day figures for multi-day counts; nothing for single-day counts or when absent. */
export function DayByDaySection({ query }: { query: ResultsQuery }) {
  const days = query.data?.daily ?? [];
  if (days.length < 2) return null;
  return (
    <Section id="days" title="Day by day" description="Participation on each day of the count.">
      <DailyFigures days={days} />
    </Section>
  );
}

/** District leaderboard; nothing when the outputs have no district figures. */
export function DistrictRankingsSection({ query }: { query: ResultsQuery }) {
  const districts = query.data?.districts ?? [];
  if (!districts.some((d) => (d.checklists ?? 0) > 0)) return null;
  return (
    <Section
      id="district-rankings"
      title="District rankings"
      description="Districts ranked by checklists, species or eBirders in this count."
    >
      <DistrictRankings districts={districts} />
    </Section>
  );
}

/** The pipeline's own maps for a section (static images and interactive maps). */
export function GeneratedMaps({
  query,
  section = 'where',
}: {
  query: ResultsQuery;
  section?: OutputAsset['section'];
}) {
  const assets = query.data?.assets ?? [];
  if (!assets.some((a) => a.section === section)) return null;
  return (
    <div className="mt-10">
      <OutputVisuals assets={assets} section={section} title="Maps from the analysis" />
    </div>
  );
}

export function PartnersSection({ event }: { event: BCIEvent }) {
  return (
    <Section
      id="partners"
      title="Partners and collaborators"
      description="Organisations partnering on this count."
    >
      <PartnersAndCollaborators logos={eventPartnerLogos(event)} />
    </Section>
  );
}
