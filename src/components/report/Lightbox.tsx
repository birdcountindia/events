import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { GalleryPhoto } from '@/api/types';
import { cn } from '@/lib/cn';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { BirdImage } from '@/components/media/BirdImage';
import { ChevronLeft, ChevronRight, CloseIcon } from '@/components/icons';
import { ExternalLink } from '@/components/ui/ExternalLink';

/** What the viewer needs; event gallery photos and species photos both fit. */
export type LightboxPhoto = Pick<GalleryPhoto, 'speciesName' | 'image'> &
  Partial<Pick<GalleryPhoto, 'photographer' | 'location'>> & {
    /** Ready-made credit line (e.g. "Photo: Marco Valentini"); replaces "© photographer". */
    credit?: string;
    /** Label drawn on the photo's bottom-left corner (falls back to `photographer`). */
    photoLabel?: string | null;
    /** Links shown under the credit (e.g. SoIB factsheet, eBird). */
    links?: { label: string; href: string }[];
    /** Details panel shown beside the photo (below it on phones); replaces the caption. */
    info?: ReactNode;
  };

interface LightboxProps {
  photos: LightboxPhoto[];
  index: number | null;
  onChange: (index: number | null) => void;
}

const navButton =
  'grid size-10 place-items-center border-2 border-line bg-surface hover:bg-surface-2';

/** Modal photo viewer: Esc closes, ←/→ navigate, focus is trapped and restored. */
export function Lightbox({ photos, index, onChange }: LightboxProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const open = index !== null && photos[index] !== undefined;
  const close = useCallback(() => onChange(null), [onChange]);
  useFocusTrap(dialog, open, close);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onChange(((index ?? 0) + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChange(((index ?? 0) - 1 + photos.length) % photos.length);
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, index, photos.length, onChange]);

  // A new photo's details start from the top.
  useEffect(() => {
    panel.current?.scrollTo?.({ top: 0 });
    dialog.current?.scrollTo?.({ top: 0 });
  }, [index]);

  if (!open || index === null) return null;
  const photo = photos[index];
  if (!photo) return null;
  const withInfo = Boolean(photo.info);

  const controls = (
    <div className="flex items-center gap-2">
      <span className="mr-auto text-sm text-muted tabular sm:mr-2" aria-live="polite">
        {index + 1} / {photos.length}
      </span>
      <button
        type="button"
        onClick={() => onChange((index - 1 + photos.length) % photos.length)}
        className={navButton}
        aria-label="Previous photo"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={() => onChange((index + 1) % photos.length)}
        className={navButton}
        aria-label="Next photo"
      >
        <ChevronRight className="size-5" />
      </button>
      <button
        type="button"
        onClick={close}
        className="grid size-10 place-items-center border-2 border-line bg-mustard text-on-accent"
        aria-label="Close"
      >
        <CloseIcon className="size-5" />
      </button>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close photo"
        className="absolute inset-0 cursor-default bg-black/80"
        onClick={close}
      />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={`Photo ${index + 1} of ${photos.length}: ${photo.speciesName}`}
        className={cn(
          'relative max-h-[calc(100dvh-1rem)] w-full overflow-y-auto border-2 border-line bg-surface shadow-brut-lg sm:max-h-[calc(100dvh-2rem)]',
          withInfo
            ? 'max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:overflow-hidden'
            : 'max-w-4xl',
        )}
      >
        {/* Beside a taller panel, the photo sits centred on a dark backdrop. */}
        <div className={cn(withInfo && 'lg:flex lg:items-center lg:bg-black [&>*]:lg:w-full')}>
          <BirdImage
            // Close-up view: the larger file when there is one (thumbnails stay small).
            src={photo.image.fullSrc ?? photo.image.src}
            // The (already downloaded) thumbnail stands in until the large file arrives.
            placeholderSrc={photo.image.fullSrc ? photo.image.src : undefined}
            alt={photo.image.alt}
            caption={photo.image.src ? undefined : photo.speciesName}
            silhouette={photo.image.placeholder?.silhouette}
            tone={photo.image.placeholder?.tone}
            aspect="aspect-[3/2]"
            priority
            credit={photo.photoLabel ?? photo.photographer}
            creditSize="lg"
            imgClassName="object-contain bg-black"
          />
        </div>
        {withInfo ? (
          <div
            ref={panel}
            className="flex flex-col border-t-2 border-line lg:max-h-[calc(100dvh-2.25rem)] lg:border-t-0 lg:border-l-2"
          >
            <div className="border-b border-hairline p-3">{controls}</div>
            <div className="p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">{photo.info}</div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-display text-xl">{photo.speciesName}</p>
              {(photo.credit || photo.photographer || photo.location) && (
                <p className="text-sm text-muted">
                  {[
                    photo.credit ?? (photo.photographer && `© ${photo.photographer}`),
                    photo.location,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
              {photo.links && photo.links.length > 0 && (
                <p className="mt-1 flex flex-wrap gap-x-3 text-sm">
                  {photo.links.map((l) => (
                    <ExternalLink key={l.href} href={l.href}>
                      {l.label}
                    </ExternalLink>
                  ))}
                </p>
              )}
            </div>
            {controls}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
