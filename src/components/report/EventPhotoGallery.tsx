import { useState, type ReactNode } from 'react';
import type { EventPhoto } from '@/api/types';
import { cn } from '@/lib/cn';
import { ML_HOME, ML_NAME, mlSrcSet, photographerName, shortCredit } from '@/lib/macaulay';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { Button } from '@/components/ui/Button';
import { Lightbox, type LightboxPhoto } from './Lightbox';

/** Photos shown before "Show all". */
const FIRST = 12;

interface EventPhotoGalleryProps {
  photos: EventPhoto[];
  /** Event name, for the details panel ("Picked by the coordinators of …"). */
  eventName?: string;
}

/**
 * Masonry grid of the photos an event's coordinators picked from the
 * Macaulay Library. Each photo keeps its own shape; selecting it opens the
 * details (photographer, place, date, licence, full credit) and every photo
 * links to its page on the Macaulay Library.
 */
export function EventPhotoGallery({ photos, eventName }: EventPhotoGalleryProps) {
  const [open, setOpen] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const shown = all ? photos : photos.slice(0, FIRST);

  const viewer: LightboxPhoto[] = shown.map((p) => ({
    speciesName: p.speciesName,
    image: { src: p.image.src, fullSrc: p.image.fullSrc, alt: p.image.alt },
    photoLabel: shortCredit(p),
    info: <EventPhotoDetails photo={p} eventName={eventName} />,
  }));

  return (
    <div>
      <ul className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4" aria-label="Event photos">
        {shown.map((p, i) => (
          <li key={p.id} className="mb-3 break-inside-avoid sm:mb-4">
            <GalleryTile photo={p} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>
      {photos.length > FIRST && (
        <div className="mt-2 flex justify-center">
          <Button variant="outline" size="sm" onClick={() => setAll((v) => !v)}>
            {all ? 'Show fewer photos' : `Show all ${photos.length} photos`}
          </Button>
        </div>
      )}
      <p className="mt-4 text-xs text-muted">
        {photos.some((p) => p.sample)
          ? 'Sample photos: each species’ main photo on eBird, not necessarily taken during this event. From the '
          : 'Photos picked by the event’s coordinators from the '}
        <ExternalLink href={ML_HOME}>{ML_NAME}</ExternalLink>, shown for non-commercial use. Select
        a photo for its details; each links to its original page.
      </p>
      <PhotoRights
        credits={shown.filter((p) => !p.license).map((p) => p.photographer)}
        className="mt-1"
      />
      <Lightbox photos={viewer} index={open} onChange={setOpen} />
    </div>
  );
}

function GalleryTile({ photo: p, onOpen }: { photo: EventPhoto; onOpen: () => void }) {
  const [failed, setFailed] = useState(false);
  const ratio = p.width && p.height ? `${p.width} / ${p.height}` : '4 / 3';
  return (
    <figure className="m-0">
      <button
        type="button"
        onClick={onOpen}
        className="group relative block w-full cursor-zoom-in overflow-hidden border-2 border-line bg-surface-2"
        style={{ aspectRatio: ratio }}
        aria-label={`Photo details: ${p.speciesName} by ${photographerName(p)}`}
      >
        {failed ? (
          <span className="absolute inset-0 grid place-items-center p-3 text-center text-xs text-muted">
            Photo couldn’t load. It’s still on the Macaulay Library (link below).
          </span>
        ) : (
          <img
            src={p.image.src}
            srcSet={mlSrcSet(p.assetId)}
            sizes="(min-width: 1024px) 18rem, (min-width: 640px) 33vw, 50vw"
            alt={p.image.alt}
            width={p.width ?? undefined}
            height={p.height ?? undefined}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </button>
      <figcaption className="mt-1.5 text-xs leading-snug">
        <span className="block font-semibold">{p.speciesName}</span>
        <span className="flex flex-wrap items-baseline gap-x-2 text-muted">
          <span className="min-w-0 truncate">
            {p.license ? '' : '© '}
            {photographerName(p)}
          </span>
          <a
            href={p.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-ink underline decoration-hairline underline-offset-2 hover:decoration-current"
            aria-label={`${p.id} on the Macaulay Library: ${p.speciesName} (opens in a new tab)`}
          >
            {p.id} ↗
          </a>
        </span>
      </figcaption>
    </figure>
  );
}

/** Details beside the enlarged photo. */
export function EventPhotoDetails({
  photo: p,
  eventName,
}: {
  photo: EventPhoto;
  eventName?: string;
}) {
  const who = photographerName(p);
  return (
    <div className="space-y-5 text-sm">
      <header>
        <h2 className="font-display text-2xl leading-tight">{p.speciesName}</h2>
        {p.scientificName && (
          <p className="mt-0.5 text-base text-muted italic">{p.scientificName}</p>
        )}
        <p className="mt-2 font-semibold">
          <ExternalLink href={p.sourceUrl}>View original on the Macaulay Library</ExternalLink>
        </p>
      </header>

      <dl className="divide-y divide-hairline border-y border-hairline">
        <Row term="Photographer">{who}</Row>
        <Row term="Date">{p.date ?? 'Not stated'}</Row>
        <Row term="Location">{p.location ?? 'Not stated'}</Row>
        <Row term="Asset">
          <a
            href={p.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-hairline underline-offset-2 hover:decoration-current"
          >
            {p.id}
          </a>
        </Row>
        <Row term="Licence">
          {p.license ? (
            p.licenseUrl ? (
              <ExternalLink href={p.licenseUrl}>{p.license}</ExternalLink>
            ) : (
              p.license
            )
          ) : (
            <>© {who}. All rights reserved by the photographer.</>
          )}
        </Row>
      </dl>

      <section aria-labelledby="photo-credit-title">
        <h3
          id="photo-credit-title"
          className="mb-1.5 text-xs font-bold tracking-wide text-muted uppercase"
        >
          Credit
        </h3>
        <p className="border-l-4 border-mustard bg-surface-2 px-3 py-2 leading-relaxed">
          “{p.speciesName}” {p.license ? `by ${who}` : `© ${who}`},{' '}
          <a
            href={p.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-hairline underline-offset-2"
          >
            {ML_NAME} ({p.id})
          </a>
          {p.license ? (
            <>
              , licensed under{' '}
              {p.licenseUrl ? (
                <a
                  href={p.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-hairline underline-offset-2"
                >
                  {p.license}
                </a>
              ) : (
                p.license
              )}
              .
            </>
          ) : (
            '. Shown for non-commercial use.'
          )}
        </p>
      </section>

      <p className="border-t border-hairline pt-3 text-xs text-muted">
        {p.sample
          ? `Sample photo for ${eventName ?? 'this event'}: not picked by its coordinators and not necessarily taken during the count. Photographer as credited by eBird.`
          : `Picked by the coordinators of ${eventName ?? 'this event'}. Details as listed on the Macaulay Library.`}
      </p>
    </div>
  );
}

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className={cn('grid grid-cols-[6.5rem_1fr] gap-3 py-2')}>
      <dt className="font-semibold">{term}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}
