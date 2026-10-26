import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/format';
import { eventLocation } from '@/lib/eventPresentation';
import { useEvents } from '@/hooks/queries';
import { ButtonLink } from '@/components/ui/Button';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { EBIRD_SUBMIT_URL } from '@/lib/externalLinks';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tape } from '@/components/collage/Tape';
import { FlyingBirds } from '@/components/collage/doodles';
import { HORNBILLS_ILLUSTRATION as art } from '@/content/photos';

const TORN =
  'polygon(0 3%, 12% 0, 30% 2%, 52% 0, 74% 3%, 100% 0, 99% 30%, 100% 62%, 98% 100%, 70% 97%, 44% 100%, 18% 97%, 0 100%, 2% 66%, 0 34%)';

/**
 * Irregular, leafy canopy silhouette behind the hornbills: a lumpy crown that
 * runs off the bottom of the card, so the birds sit in foliage rather than on
 * a geometric circle.
 */
function CanopyShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 380" preserveAspectRatio="none" aria-hidden className={className}>
      <path
        fill="currentColor"
        d="M14 380 C2 334 6 292 26 262 C4 234 12 190 46 176 C36 136 66 108 100 116 C104 78 140 56 172 70 C190 34 234 26 258 52 C290 32 332 46 338 84 C374 88 398 122 384 156 C404 180 400 220 378 238 C398 268 392 314 368 334 C380 352 380 368 376 380 Z"
      />
      {/* A few loose leaf clumps break up the outline. */}
      <g fill="currentColor">
        <ellipse cx="66" cy="132" rx="26" ry="17" transform="rotate(-30 66 132)" />
        <ellipse cx="326" cy="70" rx="24" ry="15" transform="rotate(25 326 70)" />
        <ellipse cx="22" cy="228" rx="18" ry="12" transform="rotate(-60 22 228)" />
        <ellipse cx="390" cy="200" rx="16" ry="11" transform="rotate(70 390 200)" />
        <ellipse cx="206" cy="40" rx="22" ry="13" transform="rotate(-8 206 40)" />
      </g>
    </svg>
  );
}

const TILT = ['-rotate-2', 'rotate-1', '-rotate-1'];

/** Tilted ticket stubs for the next few counts. */
function ComingUp() {
  const { data, isPending } = useEvents();
  const next = (data ?? []).filter((e) => e.status === 'upcoming').slice(0, 3);
  if (!isPending && next.length === 0) return null;
  return (
    <div>
      <p className="mb-3 font-hand text-2xl leading-none">Coming up next…</p>
      <ul className="space-y-3">
        {isPending
          ? Array.from({ length: 3 }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-14 w-full !bg-white/40" />
              </li>
            ))
          : next.map((e, i) => (
              <li key={e.slug} className={cn('transition-transform hover:rotate-0', TILT[i])}>
                <Link
                  to={`/events/${e.slug}`}
                  className="flex items-stretch border-2 border-line bg-surface text-ink shadow-brut-sm hover:shadow-brut"
                >
                  <span className="grid w-16 shrink-0 place-items-center border-r-2 border-dashed border-line bg-mustard px-1 text-center text-[0.7rem] leading-tight font-bold text-on-accent uppercase">
                    {formatDateRange(e.startDate, e.endDate).replace(/ \d{4}$/, '')}
                  </span>
                  <span className="min-w-0 px-3 py-2">
                    <span className="block truncate text-sm font-bold">
                      {e.shortName ?? e.name}
                    </span>
                    <span className="block truncate text-xs text-muted">{eventLocation(e)}</span>
                  </span>
                </Link>
              </li>
            ))}
      </ul>
    </div>
  );
}

/**
 * "Be a part of the next count": copy, upcoming-count tickets and the hornbill
 * illustration rising from the bottom edge on a leafy canopy shape. Lays itself out
 * by its own width (wide row on tablets, narrow column on large screens).
 */
export function JoinCta() {
  return (
    <section
      aria-labelledby="join-title"
      className="@container relative h-full overflow-hidden bg-promo text-promo-ink"
      style={{ clipPath: TORN }}
    >
      <FlyingBirds aria-hidden className="absolute top-5 right-6 h-8 w-16 text-current/70" />
      <div
        className={cn(
          'grid h-full gap-x-8 gap-y-7 px-6 pt-8',
          "[grid-template-areas:'text'_'tags'_'art']",
          "@2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @2xl:px-10 @2xl:[grid-template-areas:'text_art'_'tags_art']",
          "@5xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] @5xl:[grid-template-areas:'text_tags_art']",
        )}
      >
        <div className="self-center [grid-area:text] @5xl:pb-10">
          <h2
            id="join-title"
            className="max-w-[12ch] font-display text-[1.9rem] !leading-[0.95] @2xl:text-[2.4rem]"
          >
            Be a part of the next count
          </h2>
          <p className="mt-3 max-w-[28ch] text-sm @2xl:text-base">
            Join an event near you and help us record India’s birds. No experience needed.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink to="/events?status=upcoming" variant="primary" arrow>
              Explore events
            </ButtonLink>
            <ExternalLink href={EBIRD_SUBMIT_URL} button>
              Submit a checklist on eBird
            </ExternalLink>
          </div>
        </div>

        <div className="self-center [grid-area:tags] @2xl:pb-10">
          <ComingUp />
        </div>

        {/* Illustration sits on the bottom edge, as if rising out of the card. */}
        <figure className="relative m-0 flex min-h-72 items-end justify-center self-stretch [grid-area:art] @2xl:min-h-[24rem]">
          <CanopyShape className="absolute bottom-0 left-1/2 h-[90%] w-[min(100%,26rem)] -translate-x-1/2 text-mustard @2xl:w-[min(100%,30rem)]" />
          <Tape className="top-10 right-[14%] z-10" rotate={12} tone="blue" />
          <img
            src={art.src}
            alt={art.alt}
            width={art.width}
            height={art.height}
            loading="lazy"
            decoding="async"
            // The artwork is cropped straight at the sides; fade those edges into the canopy.
            className="relative h-72 w-auto [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)] @2xl:h-[24rem]"
          />
          <figcaption className="absolute right-0 bottom-3 z-10 bg-surface/85 px-2 py-0.5 text-[0.68rem] text-ink">
            Illustration: {art.author}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
