import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { formatDateRange, formatTimestampDate } from '@/lib/format';
import { DATA_STAGE_LABEL } from '@/lib/eventPresentation';
import type { EventWithStatus } from '@/hooks/queries';
import { useEvent } from '@/hooks/queries';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ButtonLink } from '@/components/ui/Button';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { ebirdRegionUrl } from '@/lib/externalLinks';
import { Chip } from '@/components/ui/Chip';
import { StatBlock, StatRow } from '@/components/ui/StatBlock';
import { StatusChip } from '@/components/events/StatusChip';
import { BirdImage } from '@/components/media/BirdImage';
import { eventBanner } from '@/content/eventBanners';
import { Tape } from '@/components/collage/Tape';
import { ArrowLeft, CalendarIcon } from '@/components/icons';
import { Congratulations } from './Congratulations';

const CATEGORY_LABEL = {
  main: 'Main event',
  regional: 'Regional event',
  partner: 'Partner event',
} as const;

function ParentLink({ slug }: { slug: string }) {
  const { data: parent } = useEvent(slug);
  if (!parent) return null;
  return (
    <Link
      to={`/events/${parent.slug}`}
      className="inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
    >
      <ArrowLeft className="size-4" />
      Part of {parent.name}
    </Link>
  );
}

interface EventHeroProps {
  event: EventWithStatus;
  /** Override the headline stats (e.g. parent events show none here). */
  showStats?: boolean;
  subtitle?: string;
}

export function EventHero({ event, showStats = true, subtitle }: EventHeroProps) {
  const long = event.name.length > 48;
  const hasResults = event.dataStage !== 'none' && event.hasResults !== false;
  const banner = eventBanner(event, 'L');
  return (
    <header className="relative">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Events', to: '/events' },
          { label: event.shortName ?? event.name },
        ]}
        className="mb-5"
      />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
        <div className="min-w-0">
          {event.parentSlug && (
            <div className="mb-3">
              <ParentLink slug={event.parentSlug} />
            </div>
          )}
          <div className="mb-4 flex flex-wrap gap-1.5">
            <StatusChip status={event.status} wording="long" />
            <Chip tone="neutral">{CATEGORY_LABEL[event.category]}</Chip>
            {hasResults && (
              <Chip tone="outline" className="border-hairline">
                {DATA_STAGE_LABEL[event.dataStage]}
              </Chip>
            )}
          </div>
          <h1
            className={cn(
              'font-display break-words',
              long
                ? 'text-[clamp(1.9rem,3.6vw,2.8rem)] !leading-[1]'
                : 'text-[clamp(2.6rem,6vw,4.75rem)] !leading-[0.9]',
            )}
          >
            {event.name}
          </h1>
          <div>
            <Congratulations event={event} />
          </div>
          {subtitle && <p className="mt-3 text-lg font-semibold">{subtitle}</p>}
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon className="size-4" />
              {event.status === 'past' ? 'Held on ' : ''}
              {formatDateRange(event.startDate, event.endDate)}
            </span>
            <span aria-hidden className="text-muted">
              •
            </span>
            <span className="text-muted">{event.audience}</span>
          </p>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/90">
            {event.description}
          </p>

          {showStats && event.stats.some((s) => s.value !== null || s.pending) && (
            <div className="relative mt-7 max-w-xl">
              <StatRow label="Key numbers">
                {event.stats.slice(0, 3).map((s) => (
                  <StatBlock
                    key={s.key}
                    label={s.label}
                    value={s.value}
                    pending={s.pending}
                    size="lg"
                    countUp
                  />
                ))}
              </StatRow>
              {event.lastUpdated && (
                <p className="mt-3 text-xs text-muted">
                  {DATA_STAGE_LABEL[event.dataStage]} · Updated{' '}
                  {formatTimestampDate(event.lastUpdated)}
                </p>
              )}
            </div>
          )}

          {(hasResults || event.scope.ebirdRegion) && (
            <div className="mt-7 flex flex-wrap gap-3">
              {hasResults && (
                <ButtonLink to={`/events/${event.slug}/results`} variant="primary" arrow>
                  View results
                </ButtonLink>
              )}
              {event.scope.ebirdRegion && (
                <ExternalLink href={ebirdRegionUrl(event.scope.ebirdRegion)} button>
                  {event.scope.stateName ?? 'India'} on eBird
                </ExternalLink>
              )}
            </div>
          )}
        </div>
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <BirdImage
            src={banner?.src ?? event.image.src}
            alt={banner?.alt ?? event.image.alt}
            caption={banner || event.image.src ? undefined : 'Photo coming soon'}
            silhouette={event.image.placeholder?.silhouette}
            tone={event.image.placeholder?.tone}
            aspect={banner?.aspect ?? 'aspect-[4/3]'}
            priority
            className={cn('border-2 border-line shadow-brut-lg', banner && 'bg-white')}
          />
          {/* Decorative tape only on photos: it would cover a banner's lettering. */}
          {!banner && (
            <>
              <Tape className="-top-3 left-8" rotate={-6} />
              <Tape className="-right-4 bottom-8" rotate={70} tone="blue" />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
