import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { GalleryPhoto } from '@/api/types';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { BirdImage } from '@/components/media/BirdImage';
import { ChevronLeft, ChevronRight, CloseIcon } from '@/components/icons';
import { ExternalLink } from '@/components/ui/ExternalLink';

/** What the viewer needs; event gallery photos and species photos both fit. */
export type LightboxPhoto = Pick<GalleryPhoto, 'speciesName' | 'image'> &
  Partial<Pick<GalleryPhoto, 'photographer' | 'location'>> & {
    /** Ready-made credit line (e.g. "Photo: Marco Valentini"); replaces "© photographer". */
    credit?: string;
    /** Photographer's name for the label on the photo (falls back to `photographer`). */
    contributor?: string | null;
    /** Links shown under the credit (e.g. SoIB factsheet, eBird). */
    links?: { label: string; href: string }[];
  };

interface LightboxProps {
  photos: LightboxPhoto[];
  index: number | null;
  onChange: (index: number | null) => void;
}

/** Modal photo viewer: Esc closes, ←/→ navigate, focus is trapped and restored. */
export function Lightbox({ photos, index, onChange }: LightboxProps) {
  const dialog = useRef<HTMLDivElement>(null);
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

  if (!open || index === null) return null;
  const photo = photos[index];
  if (!photo) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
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
        className="relative w-full max-w-4xl border-2 border-line bg-surface shadow-brut-lg"
      >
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
          credit={photo.contributor ?? photo.photographer}
          creditSize="lg"
          imgClassName="object-contain bg-black"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="font-display text-xl">{photo.speciesName}</p>
            {(photo.credit || photo.photographer || photo.location) && (
              <p className="text-sm text-muted">
                {[photo.credit ?? (photo.photographer && `© ${photo.photographer}`), photo.location]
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
          <div className="flex items-center gap-2">
            <span className="mr-2 text-sm text-muted tabular" aria-live="polite">
              {index + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => onChange((index - 1 + photos.length) % photos.length)}
              className="grid size-10 place-items-center border-2 border-line bg-surface hover:bg-surface-2"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => onChange((index + 1) % photos.length)}
              className="grid size-10 place-items-center border-2 border-line bg-surface hover:bg-surface-2"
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
        </div>
      </div>
    </div>,
    document.body,
  );
}
