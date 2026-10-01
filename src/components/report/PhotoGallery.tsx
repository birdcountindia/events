import { useState } from 'react';
import type { GalleryPhoto } from '@/api/types';
import { cn } from '@/lib/cn';
import { BirdImage } from '@/components/media/BirdImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { Lightbox } from './Lightbox';

interface PhotoGalleryProps {
  photos: GalleryPhoto[];
  /** Show only the first N (preview mode). */
  limit?: number;
}

/** "Most rated photos from the event", highest rated first, opening in a lightbox. */
export function PhotoGallery({ photos, limit }: PhotoGalleryProps) {
  const [open, setOpen] = useState<number | null>(null);
  const sorted = [...photos].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  const shown = limit ? sorted.slice(0, limit) : sorted;

  if (photos.length === 0) {
    return (
      <EmptyState compact title="No photos yet">
        Photos from this count will appear here once participants share them.
      </EmptyState>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p, i) => (
          <li key={p.id} className={cn(i === 0 && !limit && 'sm:col-span-2 sm:row-span-2')}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group block h-full w-full text-left"
              aria-label={`Open photo: ${p.speciesName} by ${p.photographer}`}
            >
              <span className="relative block overflow-hidden border-2 border-line transition-transform group-hover:-rotate-1">
                <BirdImage
                  src={p.image.src}
                  alt={p.image.alt}
                  caption={p.image.src ? undefined : p.speciesName}
                  silhouette={p.image.placeholder?.silhouette}
                  tone={p.image.placeholder?.tone}
                  aspect={i === 0 && !limit ? 'aspect-square' : 'aspect-[4/3]'}
                  className="h-full"
                />
              </span>
              <span className="mt-1.5 block truncate text-xs">
                <span className="font-semibold">{p.speciesName}</span>
                <span className="text-muted"> · © {p.photographer}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox photos={shown} index={open} onChange={setOpen} />
    </>
  );
}
