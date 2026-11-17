import { useMemo } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingRegion } from '@/components/ui/Skeleton';
import { EventCard, EventCardSkeleton } from '@/components/events/EventCard';
import { useEvents } from '@/hooks/queries';
import { pickFeatured } from '@/lib/featured';

export function FeaturedEvents() {
  const { data, isPending, isError, refetch, isRefetching } = useEvents();
  const featured = useMemo(() => (data ? pickFeatured(data) : []), [data]);

  return (
    <section aria-labelledby="featured-title">
      <SectionHeading
        id="featured-title"
        title="Featured events"
        sparks
        action={{ label: 'View all events', to: '/events' }}
        className="mb-5"
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
      ) : isPending ? (
        <LoadingRegion label="Loading events" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </LoadingRegion>
      ) : featured.length === 0 ? (
        <EmptyState>No events are listed yet. Check back soon!</EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((event, i) => (
            <EventCard
              key={event.slug}
              event={event}
              priority={i === 0}
              // Numbers live on the event page; the home page just points to it.
              showStats={false}
              bannerSize="L"
              className="animate-rise"
              style={{ animationDelay: `${i * 90}ms` }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
