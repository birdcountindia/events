import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/format';
import { DATA_STAGE_LABEL } from '@/lib/eventPresentation';
import type { EventWithStatus } from '@/hooks/queries';
import { ArrowRight, CalendarIcon } from '@/components/icons';
import { BirdImage } from '@/components/media/BirdImage';
import { eventBanner } from '@/content/eventBanners';
import { Chip } from '@/components/ui/Chip';
import { StatusChip } from './StatusChip';

const CATEGORY_LABEL = {
  main: 'Main event',
  regional: 'Regional',
  partner: 'Partner event',
} as const;

/** Wireframe page 1 row: title, description and dates, status, "View →". */
export function EventListItem({
  event,
  parentName,
}: {
  event: EventWithStatus;
  parentName?: string;
}) {
  const banner = eventBanner(event, 'S');
  const highlighted = event.status !== 'past';
  return (
    <article
      className={cn(
        'group relative grid grid-cols-[6rem_1fr] gap-4 border-2 bg-surface p-3 transition-[transform,box-shadow] sm:grid-cols-[10rem_1fr_auto] sm:gap-x-8 sm:p-4 lg:gap-x-10',
        highlighted
          ? 'border-line shadow-brut-sm hover:-translate-y-0.5 hover:shadow-brut'
          : 'border-hairline hover:border-line',
      )}
    >
      <BirdImage
        src={banner?.src ?? event.image.src}
        alt=""
        silhouette={event.image.placeholder?.silhouette}
        tone={event.image.placeholder?.tone}
        className={
          banner
            ? cn(banner.aspect, 'self-start border-2 border-line bg-white')
            : 'aspect-square self-start border-2 border-line sm:aspect-[4/3]'
        }
      />
      <div className="min-w-0">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <StatusChip status={event.status} isNext={event.isNext} wording="long" />
          <Chip tone="neutral">{CATEGORY_LABEL[event.category]}</Chip>
          {event.dataStage !== 'none' && (
            <Chip tone="outline" className="border-hairline">
              {DATA_STAGE_LABEL[event.dataStage]}
            </Chip>
          )}
        </div>
        <h3 className="font-display text-xl !leading-tight sm:text-2xl">
          {/* The whole row is clickable via the stretched link. */}
          <Link
            to={`/events/${event.slug}`}
            className="break-words after:absolute after:inset-0 hover:underline focus-visible:outline-none"
          >
            {event.name}
          </Link>
        </h3>
        {parentName && <p className="text-xs font-semibold text-muted">Part of {parentName}</p>}
        <p className="mt-1 line-clamp-2 text-sm text-muted">{event.tagline}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm font-medium">
          <CalendarIcon className="size-4 shrink-0" />
          {event.status === 'past' ? 'Held on: ' : ''}
          {formatDateRange(event.startDate, event.endDate)}
        </p>
      </div>
      <span
        aria-hidden
        className="col-span-2 flex items-center justify-end gap-1.5 self-end text-sm font-bold sm:col-span-1"
      >
        View <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </span>
    </article>
  );
}
