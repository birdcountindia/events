import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { formatMonthRangeShort, formatDateRange } from '@/lib/format';
import { eventCta, headlineStats } from '@/lib/eventPresentation';
import { useToday, type EventWithStatus } from '@/hooks/queries';
import { countdownLabel, daysBetween } from '@/lib/dates';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { StatBlock, StatRow } from '@/components/ui/StatBlock';
import { ButtonLink } from '@/components/ui/Button';
import { BirdImage } from '@/components/media/BirdImage';
import { eventBanner, type BannerSize } from '@/content/eventBanners';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusChip } from './StatusChip';

interface EventCardProps {
  event: EventWithStatus;
  className?: string;
  priority?: boolean;
  style?: React.CSSProperties;
  /** Show the headline numbers (default). Without them the card shows the dates instead. */
  showStats?: boolean;
  /** Banner variant: small (default; Events page) or large (home page). */
  bannerSize?: BannerSize;
}

/** Featured event card (mockup): photo, chips, name, audience, three stats, CTA. */
export function EventCard({
  event,
  className,
  priority,
  style,
  showStats = true,
  bannerSize = 'S',
}: EventCardProps) {
  const banner = eventBanner(event, bannerSize);
  const cta = eventCta(event, event.status);
  const stats = headlineStats(event.stats);
  const titleId = `event-card-${event.slug}`;
  const today = useToday();
  // Upcoming with nothing to show yet: a countdown beats a row of N/A.
  const showCountdown = event.status === 'upcoming' && stats.every((s) => s.value === null);
  return (
    <Card
      as="article"
      aria-labelledby={titleId}
      className={cn('flex flex-col', className)}
      style={style}
    >
      <div className="relative">
        <BirdImage
          src={banner?.src ?? event.image.src}
          alt={banner?.alt ?? event.image.alt}
          silhouette={event.image.placeholder?.silhouette}
          tone={event.image.placeholder?.tone}
          // A banner keeps its own 4:3 shape (whole, uncropped); photos keep the torn 16:9.
          aspect={banner?.aspect ?? 'aspect-[16/9]'}
          torn={!banner}
          priority={priority}
          className={banner ? 'border-b-2 border-line bg-white' : undefined}
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <StatusChip status={event.status} isNext={event.isNext} />
          <Chip tone="date">
            <span className="sr-only">
              Dates: {formatDateRange(event.startDate, event.endDate)}
            </span>
            <span aria-hidden>{formatMonthRangeShort(event.startDate, event.endDate)}</span>
          </Chip>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-4 pt-3 pb-5 sm:px-5">
        <h3 id={titleId} className="font-display text-[1.45rem] !leading-[1.02]">
          <Link
            to={`/events/${event.slug}`}
            className="line-clamp-3 hover:underline"
            title={event.name}
          >
            {event.shortName && event.name.length > 60 ? event.shortName : event.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[0.8rem] text-muted">{event.audience}</p>
        <div className="my-4 h-px bg-hairline" />
        {showCountdown ? (
          <div className="mb-5">
            <p className="font-display text-[1.7rem] !leading-none">
              {countdownLabel(daysBetween(today, event.startDate))}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              {formatDateRange(event.startDate, event.endDate)}
            </p>
          </div>
        ) : !showStats ? (
          <p className="mb-5 text-sm font-semibold">
            {formatDateRange(event.startDate, event.endDate)}
          </p>
        ) : (
          <StatRow className="mb-5" label="Key numbers">
            {stats.map((s) => (
              <StatBlock
                key={s.key}
                label={s.label}
                value={s.value}
                pending={s.pending}
                size="md"
              />
            ))}
          </StatRow>
        )}
        <div className="mt-auto">
          <ButtonLink to={cta.to} variant={cta.variant} size="sm" arrow aria-describedby={titleId}>
            {cta.label}
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}

export function EventCardSkeleton() {
  return (
    <div className="border-2 border-hairline">
      <Skeleton className="aspect-[16/9] w-full" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-9 w-32" />
      </div>
    </div>
  );
}
