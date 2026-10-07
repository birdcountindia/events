import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/format';
import { eventLocation } from '@/lib/eventPresentation';
import { useEvents, type EventWithStatus } from '@/hooks/queries';
import { BIRDING_MOMENTS as MOMENTS } from '@/content/birdingMoments';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ButtonLink } from '@/components/ui/Button';
import { PhotoCredit } from '@/components/media/PhotoCredit';
import { StatusChip } from '@/components/events/StatusChip';
import { CalendarIcon, ChevronLeft, ChevronRight, PinIcon } from '@/components/icons';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** Time each photo stays up while auto-rotating. */
export const ROTATE_MS = 6000;

function PlayPause({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-controls="moments-slide"
      aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
      title={playing ? 'Pause slideshow' : 'Play slideshow'}
      aria-pressed={!playing}
      className={cn(
        'inline-flex h-11 items-center gap-2 border-2 border-line px-3.5 text-sm font-bold shadow-brut-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-brut active:translate-y-0.5 active:shadow-none',
        // Mustard while paused, so the stopped state is obvious.
        playing ? 'bg-surface' : 'bg-mustard text-on-accent',
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="currentColor">
        {playing ? (
          <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
        ) : (
          <path d="M8 5.5v13l10.5-6.5z" />
        )}
      </svg>
      <span aria-hidden>{playing ? 'Pause' : 'Play'}</span>
    </button>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

function Arrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  const Icon = dir === 1 ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-controls="moments-slide"
      aria-label={dir === 1 ? 'Next photo' : 'Previous photo'}
      className="grid size-11 place-items-center border-2 border-line bg-surface shadow-brut-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-brut active:translate-y-0.5 active:shadow-none"
    >
      <Icon className="size-5" />
    </button>
  );
}

/**
 * "Out in the field": one large photo of people birding at a time, with the
 * associated event, a short story and the photo credit. Navigate with the
 * arrows (top on desktop, bottom on phones), the filmstrip of event
 * thumbnails, swiping, or ←/→ when the carousel has focus.
 *
 * Auto-rotates every ROTATE_MS, pausing on hover, keyboard focus, a hidden
 * tab or the pause button; off by default for reduced-motion users.
 */
export function BirdingMomentsCarousel() {
  const [index, setIndex] = useState(0);
  const { data: events } = useEvents();
  // Auto-rotate unless the visitor prefers reduced motion; they can still press play.
  const reducedMotion = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(!reducedMotion);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const paused = !playing || hovered || focusWithin || tabHidden;
  const filmstrip = useRef<HTMLOListElement>(null);
  const swipeStart = useRef<number | null>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const total = MOMENTS.length;

  const go = useCallback(
    (next: number) => {
      const i = (next + total) % total;
      setIndex(i);
      // Keep the active thumbnail in view on narrow screens.
      filmstrip.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    },
    [total],
  );

  // ←/→ move between photos while the slide has focus.
  useEffect(() => {
    const el = slideRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [go, index]);

  // Advance after ROTATE_MS; any change of slide (manual or automatic) restarts the timer.
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(index + 1), ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [paused, index, go]);

  // Pause while the browser tab is in the background.
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const moment = MOMENTS[index] ?? MOMENTS[0];
  if (!moment) return null;

  const eventFor = (slug: string): EventWithStatus | undefined =>
    events?.find((e) => e.slug === slug);
  const event = eventFor(moment.eventSlug);

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') swipeStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      aria-labelledby="moments-title"
      aria-roledescription="carousel"
      // Hovering or using the carousel pauses rotation, so people can read and act.
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
      }}
    >
      <SectionHeading
        id="moments-title"
        title="Out in the field"
        description="People counting birds across India, and the events they take part in."
        className="mb-5"
      >
        <div className="hidden items-center gap-2 md:flex">
          <span className="mr-2 font-display text-sm tabular" aria-hidden>
            {pad(index + 1)} / {pad(total)}
          </span>
          <PlayPause playing={playing} onToggle={() => setPlaying((p) => !p)} />
          <Arrow dir={-1} onClick={() => go(index - 1)} />
          <Arrow dir={1} onClick={() => go(index + 1)} />
        </div>
      </SectionHeading>

      <div
        id="moments-slide"
        // Focusable region so ←/→ work from the keyboard.
        role="region"
        ref={slideRef}
        tabIndex={0}
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${total}: ${moment.title}`}
        // Announce changes only when the visitor is driving the carousel.
        aria-live={playing ? 'off' : 'polite'}
        className="grid touch-pan-y overflow-hidden border-2 border-line bg-surface shadow-brut md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        <div className="relative aspect-[16/10] bg-surface-2 md:aspect-auto md:min-h-[24rem]">
          <img
            key={moment.id}
            src={moment.photo.src}
            alt={moment.photo.alt}
            width={moment.photo.width}
            height={moment.photo.height}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full animate-rise object-cover select-none"
          />
          <span className="absolute top-3 left-3 bg-ink/80 px-2 py-1 font-display text-xs text-bg tabular">
            {pad(index + 1)} / {pad(total)}
            {!playing && ' · Paused'}
          </span>
        </div>

        <div key={moment.id} className="flex animate-rise flex-col gap-3 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            {event && <StatusChip status={event.status} isNext={event.isNext} wording="long" />}
            <span className="text-xs font-bold tracking-wider text-muted uppercase">
              Associated event
            </span>
          </div>
          <p className="font-display text-xl leading-tight">
            {event ? (
              <Link to={`/events/${event.slug}`} className="hover:underline">
                {event.shortName ?? event.name}
              </Link>
            ) : (
              'BCI event'
            )}
          </p>
          {event && (
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon className="size-3.5" />
                {formatDateRange(event.startDate, event.endDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <PinIcon className="size-3.5" />
                {eventLocation(event)}
              </span>
            </p>
          )}
          <h3 className="mt-2 text-2xl leading-tight font-bold">{moment.title}</h3>
          <p className="leading-relaxed text-ink/85">{moment.description}</p>
          <div className="mt-2">
            <ButtonLink to={`/events/${moment.eventSlug}`} variant="primary" size="sm" arrow>
              View event
            </ButtonLink>
          </div>
          <PhotoCredit photo={moment.photo} className="mt-auto border-t border-hairline pt-3" />
        </div>
      </div>

      {/* Phones: arrows below the slide. */}
      <div className="mt-4 flex items-center justify-between md:hidden">
        <Arrow dir={-1} onClick={() => go(index - 1)} />
        <div className="flex items-center gap-3">
          <PlayPause playing={playing} onToggle={() => setPlaying((p) => !p)} />
          <span className="font-display text-sm tabular" aria-hidden>
            {pad(index + 1)} / {pad(total)}
          </span>
        </div>
        <Arrow dir={1} onClick={() => go(index + 1)} />
      </div>

      {/* Filmstrip instead of dots: each thumbnail names its event and jumps to it. */}
      <ol
        ref={filmstrip}
        aria-label="Choose a photo"
        className="-mx-1 mt-4 flex gap-3 overflow-x-auto px-1 pt-1 pb-2 [scrollbar-width:thin]"
      >
        {MOMENTS.map((m, i) => {
          const active = i === index;
          const e = eventFor(m.eventSlug);
          const name = e ? (e.shortName ?? e.name) : m.title;
          return (
            <li key={m.id} className="shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={active ? 'true' : undefined}
                aria-label={`Show photo ${i + 1}: ${name}`}
                className={cn(
                  'relative flex w-44 items-center gap-2.5 overflow-hidden border-2 p-1.5 pr-3 text-left transition-[transform,box-shadow,border-color]',
                  active
                    ? 'border-line bg-mustard text-on-accent shadow-brut-sm'
                    : 'border-hairline bg-surface hover:-translate-y-0.5 hover:border-line',
                )}
              >
                <img
                  src={m.thumb}
                  alt=""
                  width={240}
                  height={160}
                  loading="lazy"
                  className={cn('h-10 w-14 shrink-0 object-cover', !active && 'opacity-80')}
                />
                <span className="min-w-0">
                  <span className="block text-[0.65rem] font-bold tabular opacity-70">
                    {pad(i + 1)}
                  </span>
                  <span className="line-clamp-2 text-xs leading-tight font-semibold">{name}</span>
                </span>
                {/* Progress until the next photo while auto-rotating. */}
                {active && playing && (
                  <span
                    key={index}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1 origin-left bg-ink/70"
                    style={{
                      animation: `carousel-progress ${ROTATE_MS}ms linear forwards`,
                      animationPlayState: paused ? 'paused' : 'running',
                    }}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
