import { Link } from 'react-router-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/format';
import { eventLocation } from '@/lib/eventPresentation';
import { useEvents, type EventWithStatus } from '@/hooks/queries';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ButtonLink } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { BirdImage } from '@/components/media/BirdImage';
import { eventBanner } from '@/content/eventBanners';
import { StatusChip } from '@/components/events/StatusChip';
import { CalendarIcon, ChevronLeft, ChevronRight, PinIcon } from '@/components/icons';

function Slide({ event, index, total }: { event: EventWithStatus; index: number; total: number }) {
  const titleId = `carousel-${event.slug}`;
  const banner = eventBanner(event, 'L');
  return (
    <li
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      className="w-[min(19rem,82vw)] shrink-0 snap-start"
    >
      <article
        aria-labelledby={titleId}
        className="relative flex h-full flex-col border-2 border-line bg-surface shadow-brut-sm"
      >
        <div className="relative">
          <BirdImage
            src={banner?.src ?? event.image.src}
            alt={banner?.alt ?? event.image.alt}
            silhouette={event.image.placeholder?.silhouette}
            tone={event.image.placeholder?.tone}
            aspect={banner?.aspect ?? 'aspect-[16/10]'}
            className={banner ? 'border-b-2 border-line bg-white' : undefined}
          />
          {/* On photos the status sits on the image; on banners it moves below, off the lettering. */}
          {!banner && (
            <StatusChip
              status={event.status}
              isNext={event.isNext}
              wording="long"
              className="absolute top-2.5 left-2.5"
            />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          {banner && (
            <StatusChip
              status={event.status}
              isNext={event.isNext}
              wording="long"
              className="self-start"
            />
          )}
          <h3
            id={titleId}
            className="line-clamp-2 text-lg leading-tight font-bold"
            title={event.name}
          >
            {event.shortName && event.name.length > 48 ? event.shortName : event.name}
          </h3>
          <p className="flex items-center gap-1.5 text-xs font-medium">
            <CalendarIcon className="size-3.5 shrink-0" />
            {formatDateRange(event.startDate, event.endDate)}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <PinIcon className="size-3.5 shrink-0" />
            {eventLocation(event)}
          </p>
          <p className="line-clamp-2 text-sm text-muted">{event.tagline}</p>
          <div className="mt-auto pt-2">
            <ButtonLink
              to={`/events/${event.slug}`}
              variant="dark"
              size="sm"
              arrow
              aria-describedby={titleId}
            >
              View event
            </ButtonLink>
          </div>
        </div>
      </article>
    </li>
  );
}

/**
 * Horizontally browsable events. Arrow buttons page through the cards; the
 * track is also scrollable by touch, trackpad and keyboard (focus it, then use
 * ←/→). Events are ordered ongoing → upcoming → completed.
 */
export function EventCarousel() {
  const { data: events, isPending, isError, refetch, isRefetching } = useEvents();
  const track = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    updateEdges();
    el.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges);
    return () => {
      el.removeEventListener('scroll', updateEdges);
      window.removeEventListener('resize', updateEdges);
    };
  }, [updateEdges, events]);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduced ? 'auto' : 'smooth' });
  };

  const arrow = (dir: 1 | -1) => {
    const disabled = dir === 1 ? edges.end : edges.start;
    const Icon = dir === 1 ? ChevronRight : ChevronLeft;
    return (
      <button
        type="button"
        onClick={() => page(dir)}
        disabled={disabled}
        aria-controls="event-carousel-track"
        aria-label={dir === 1 ? 'Next events' : 'Previous events'}
        className={cn(
          'grid size-11 place-items-center border-2 border-line bg-surface shadow-brut-sm transition-[transform,box-shadow,opacity]',
          'hover:-translate-y-0.5 hover:shadow-brut active:translate-y-0.5 active:shadow-none disabled:opacity-35 disabled:shadow-none',
        )}
      >
        <Icon className="size-5" />
      </button>
    );
  };

  return (
    <section aria-labelledby="carousel-title" aria-roledescription="carousel">
      <SectionHeading
        id="carousel-title"
        title="Events through the year"
        description="Browse every count: what’s on now, what’s next, and what’s been done."
        className="mb-5"
      >
        {events && events.length > 0 && (
          <div className="flex items-center gap-2">
            <Link
              to="/events?view=calendar"
              className="mr-2 text-sm font-semibold underline underline-offset-4"
            >
              Calendar view
            </Link>
            {arrow(-1)}
            {arrow(1)}
          </div>
        )}
      </SectionHeading>

      {isError ? (
        <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
      ) : isPending || !events ? (
        <LoadingRegion label="Loading events" className="flex gap-5 overflow-hidden">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-96 w-[min(19rem,82vw)] shrink-0" />
          ))}
        </LoadingRegion>
      ) : events.length === 0 ? (
        <EmptyState>No events are listed yet. Check back soon!</EmptyState>
      ) : (
        // Focusable so keyboard users can scroll it with ←/→ (WCAG 2.1.1).
        <div
          ref={track}
          id="event-carousel-track"
          role="region"
          tabIndex={0}
          aria-label="Events, scroll horizontally"
          className="relative -mx-1 overflow-x-auto scroll-px-1 px-1 pt-1 pb-4 [scrollbar-width:thin] snap-x snap-mandatory"
        >
          <ul className="flex gap-5">
            {events.map((event, i) => (
              <Slide key={event.slug} event={event} index={i} total={events.length} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
