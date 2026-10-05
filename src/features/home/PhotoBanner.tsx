import { ButtonLink } from '@/components/ui/Button';
import { PhotoCredit } from '@/components/media/PhotoCredit';
import { HOME_BANNER_PHOTO as photo } from '@/content/photos';

/** Homepage banner: a real bird photograph, short supporting copy, Explore Events. */
export function PhotoBanner() {
  return (
    <section aria-labelledby="banner-title">
      {/* The photo fills the box; the box grows with the copy, so text never spills out. */}
      <div className="relative overflow-hidden border-2 border-line shadow-brut">
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          // React 18 only forwards the lowercase attribute.
          {...{ fetchpriority: 'high' }}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[60%_45%]"
        />
        {/* Gradient keeps the copy legible over any part of the photo. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/10"
        />
        <div className="relative flex min-h-[22rem] items-end p-5 sm:min-h-[26rem] sm:items-center sm:p-10 lg:min-h-[30rem]">
          <div className="max-w-xl text-white">
            <p className="mb-3 text-xs font-bold tracking-[0.16em] uppercase opacity-90">
              Citizen science for India’s birds
            </p>
            <h1 id="banner-title" className="font-display text-[clamp(1.9rem,4.2vw,3.3rem)]">
              Count birds. Share lists. See India’s birds change.
            </h1>
            <p className="mt-4 max-w-md text-base leading-snug text-white/90 sm:text-lg">
              From backyards to campuses and wetlands, thousands of birders join BCI counts every
              year. Find a count near you and add your checklist.
            </p>
            <div className="mt-6">
              <ButtonLink to="/events" variant="primary" size="lg" arrow>
                Explore events
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
      <PhotoCredit photo={photo} className="mt-2" />
    </section>
  );
}
