import { useParams } from 'react-router-dom';
import { useEvent, useEventResults } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { NotFoundContent } from '@/features/not-found/NotFoundContent';
import { LAYOUTS } from './layouts';
import { DataDisclaimer } from '@/components/ui/Disclaimers';
import { Glossary } from '@/components/ui/Glossary';

/** Single flexible event page: picks the section layout from `event.layoutType`. */
export default function EventDetailPage() {
  const { slug } = useParams();
  const event = useEvent(slug);
  // Fetch results in parallel with the event; sections render their own states.
  const results = useEventResults(slug);
  usePageTitle(event.data?.name ?? (event.data === null ? 'Event not found' : 'Event'));

  if (event.isPending) return <PageSkeleton label="Loading event" />;
  if (event.isError) {
    return (
      <ErrorState
        title="We couldn’t load this event"
        onRetry={() => event.refetch()}
        retrying={event.isRefetching}
      />
    );
  }
  if (!event.data) {
    return (
      <NotFoundContent
        title="We couldn’t find that event"
        message={`There’s no event called “${slug}”. It may have moved or ended.`}
      />
    );
  }

  const Layout = LAYOUTS[event.data.layoutType];
  return (
    <article className="mx-auto max-w-6xl space-y-12" data-layout={event.data.layoutType}>
      <Layout event={event.data} results={results} />
      <Glossary />
      <DataDisclaimer />
    </article>
  );
}
