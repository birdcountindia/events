import { ButtonLink } from '@/components/ui/Button';
import { HandNote } from '@/components/collage/HandNote';
import { BirdSilhouette } from '@/components/collage/birds';
import { Binoculars } from '@/components/collage/doodles';

const TORN =
  'polygon(0 3%, 12% 0, 30% 2%, 52% 0, 74% 3%, 100% 0, 99% 30%, 100% 62%, 98% 100%, 70% 97%, 44% 100%, 18% 97%, 0 100%, 2% 66%, 0 34%)';

export function JoinCta() {
  return (
    <section
      aria-labelledby="join-title"
      className="relative h-full overflow-hidden bg-promo px-6 pt-7 pb-8 text-promo-ink"
      style={{ clipPath: TORN }}
    >
      <BirdSilhouette
        kind="flying"
        aria-hidden
        className="absolute top-3 right-4 h-14 w-20 -scale-x-100 text-current/85"
      />
      <h2 id="join-title" className="max-w-[12ch] font-display text-[1.9rem] !leading-[0.95]">
        Be a part of the next count
      </h2>
      <p className="mt-3 max-w-[24ch] text-sm">
        Join an event near you and help us record India’s birds.
      </p>
      <div className="mt-6 flex items-end justify-between gap-3">
        <ButtonLink to="/events?status=upcoming" variant="primary" size="sm" arrow>
          Explore events
        </ButtonLink>
        <HandNote rotate={-12} className="text-lg text-current">
          {'Birds need\npeople\nlike you!'}
        </HandNote>
      </div>
      <Binoculars
        aria-hidden
        className="absolute bottom-2 left-1/2 hidden h-6 w-9 text-current/60 xl:block"
      />
    </section>
  );
}
