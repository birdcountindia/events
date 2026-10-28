import { ButtonLink } from '@/components/ui/Button';
import { PhotoCredit } from '@/components/media/PhotoCredit';
import { HOME_BANNER_PHOTO as photo } from '@/content/photos';

/**
 * Homepage banner: copy on its own panel beside a real bird photograph (stacked
 * on phones). Text never sits on the photo, so both stay fully visible on any
 * screen size and in both themes.
 */
export function PhotoBanner() {
  return (
    <section aria-labelledby="banner-title">
      <div className="grid overflow-hidden border-2 border-line bg-panel text-panel-ink shadow-brut md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="order-2 flex flex-col justify-center p-6 sm:p-10 md:order-1 lg:p-12">
          <p className="mb-3 text-xs font-bold tracking-[0.16em] text-mustard uppercase">
            Citizen science for India’s birds
          </p>
          <h1 id="banner-title" className="font-display text-[clamp(1.9rem,3.6vw,3.1rem)]">
            Count birds. Share lists. See India’s birds change.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-panel-ink/90 sm:text-lg">
            From backyards to campuses and wetlands, thousands of birders join BCI counts every
            year. Find a count near you and add your checklist.
          </p>
          <div className="mt-7">
            <ButtonLink to="/events" variant="primary" size="lg" arrow>
              Explore events
            </ButtonLink>
          </div>
        </div>
        <div
          className="relative order-1 md:order-2 md:self-center"
          // The frame takes the photo's own shape, so the photo isn't cropped.
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            // React 18 only forwards the lowercase attribute.
            {...{ fetchpriority: 'high' }}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>
      <PhotoCredit photo={photo} className="mt-2" />
    </section>
  );
}
