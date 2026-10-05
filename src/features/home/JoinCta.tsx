import { ButtonLink } from '@/components/ui/Button';
import { HandNote } from '@/components/collage/HandNote';
import { HORNBILLS_ILLUSTRATION as art } from '@/content/photos';

const TORN =
  'polygon(0 3%, 12% 0, 30% 2%, 52% 0, 74% 3%, 100% 0, 99% 30%, 100% 62%, 98% 100%, 70% 97%, 44% 100%, 18% 97%, 0 100%, 2% 66%, 0 34%)';

/**
 * "Be a part of the next count", with the hornbill illustration. Laid out by
 * its own width: illustration beside the text when the card is wide (full-width
 * row on tablets), below the button when it's a narrow column (large screens).
 */
export function JoinCta() {
  return (
    <section
      aria-labelledby="join-title"
      className="@container relative h-full overflow-hidden bg-promo text-promo-ink"
      style={{ clipPath: TORN }}
    >
      <div className="grid h-full gap-6 px-6 pt-7 pb-6 @2xl:grid-cols-[auto_minmax(0,1fr)] @2xl:items-center @2xl:gap-10 @2xl:px-10">
        <div>
          <h2 id="join-title" className="max-w-[12ch] font-display text-[1.9rem] !leading-[0.95]">
            Be a part of the next count
          </h2>
          <p className="mt-3 max-w-[24ch] text-sm">
            Join an event near you and help us record India’s birds.
          </p>
          <div className="mt-6 flex items-end gap-6">
            <ButtonLink to="/events?status=upcoming" variant="primary" size="sm" arrow>
              Explore events
            </ButtonLink>
            <HandNote rotate={-12} className="hidden text-lg text-current @md:flex">
              {'Birds need\npeople\nlike you!'}
            </HandNote>
          </div>
        </div>
        <figure className="m-0 flex flex-col items-center">
          <img
            src={art.src}
            alt={art.alt}
            width={art.width}
            height={art.height}
            loading="lazy"
            decoding="async"
            className="h-64 w-auto drop-shadow-[3px_4px_0_rgb(0_0_0/0.15)] @2xl:h-80"
          />
          <figcaption className="mt-1 text-[0.7rem] opacity-80">
            Illustration: {art.author}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
