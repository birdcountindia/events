import { useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { Skeleton } from '@/components/ui/Skeleton';
import { BirdSilhouette } from '@/components/collage/birds';
import { useNearViewport } from '@/hooks/useNearViewport';
import { CameraIcon } from '@/components/icons';

import type { ImageTone, SilhouetteKind as Silhouette } from '@/api/types';

export interface BirdImageProps {
  /** Image URL. Missing or failing URLs fall back to an illustrated placeholder. */
  src?: string | null;
  alt: string;
  /** Shown on the placeholder only (e.g. species name). */
  caption?: string;
  tone?: ImageTone;
  silhouette?: Silhouette;
  /** Tailwind aspect utility, e.g. "aspect-[4/3]". Omit to fill the parent. */
  aspect?: string;
  treatment?: 'none' | 'duotone';
  torn?: boolean;
  /** Eager-load above-the-fold images. */
  priority?: boolean;
  /**
   * For long grids: request the image only when it comes within a few rows of
   * the viewport, and wait on a plain (non-shimmering) background meanwhile.
   */
  loadWhenNear?: boolean;
  /** Already-loaded smaller image to show while `src` loads (e.g. a thumbnail). */
  placeholderSrc?: string | null;
  /**
   * Photographer's name, drawn as a small label in the bottom-right corner of
   * the photo (not on placeholders). The label is hidden from screen readers:
   * the surrounding component states the credit once in text.
   */
  credit?: string | null;
  /** Label size: 'sm' for tiles, 'lg' for the enlarged view. */
  creditSize?: 'sm' | 'lg';
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
}

const GRADIENTS: Record<ImageTone, string> = {
  forest: 'linear-gradient(160deg, #3d6b47 0%, #2a4d34 45%, #8fae7c 100%)',
  sky: 'linear-gradient(165deg, #6f9fbf 0%, #3f6f8f 55%, #a9c7dc 100%)',
  mustard: 'linear-gradient(160deg, #e9c032 0%, #c99a1d 60%, #f1d778 100%)',
  coral: 'linear-gradient(160deg, #e8735a 0%, #b6452f 60%, #f0a58f 100%)',
  wetland: 'linear-gradient(170deg, #8a9f8f 0%, #5c7a83 50%, #c8c2a8 100%)',
  dusk: 'linear-gradient(160deg, #4a5a7a 0%, #2c3550 55%, #c9805a 100%)',
};

const DUOTONE_TINT: Record<ImageTone, string> = {
  forest: '#1f4b3a',
  sky: '#2f5f7c',
  mustard: '#b8860b',
  coral: '#a8361f',
  wetland: '#3f5f63',
  dusk: '#2c3550',
};

function Placeholder({
  caption,
  tone,
  silhouette,
}: {
  caption?: string;
  tone: ImageTone;
  silhouette: Silhouette;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: GRADIENTS[tone] }}>
      <span className="absolute -top-[18%] -right-[12%] aspect-square w-[55%] rounded-full bg-white/15" />
      <span className="absolute -bottom-[30%] -left-[10%] aspect-square w-[70%] rounded-full bg-black/10" />
      <BirdSilhouette
        kind={silhouette}
        className="absolute top-1/2 left-1/2 h-[68%] max-h-56 -translate-x-1/2 -translate-y-[56%] text-[#151512]/75"
      />
      {caption && (
        <span className="absolute right-2 bottom-2 left-2 truncate font-hand text-lg leading-none text-white/90 drop-shadow">
          {caption}
        </span>
      )}
    </div>
  );
}

/**
 * Bird photograph slot. Shows a skeleton while loading and a duotone
 * illustrated placeholder when no photo is available. Swapping in a real
 * photo only requires setting `image.src` in the data.
 */
export function BirdImage({
  src,
  alt,
  caption,
  tone = 'forest',
  silhouette = 'perched',
  aspect,
  treatment = 'none',
  torn,
  priority,
  loadWhenNear,
  placeholderSrc,
  credit,
  creditSize = 'sm',
  className,
  imgClassName,
  style,
}: BirdImageProps) {
  // 'cached': the file was already in the browser cache, so it shows without a fade.
  const [state, setState] = useState<'loading' | 'loaded' | 'cached' | 'error'>(
    src ? 'loading' : 'error',
  );
  const [nearRef, near] = useNearViewport<HTMLDivElement>(Boolean(loadWhenNear) && !priority);
  const [prevSrc, setPrevSrc] = useState(src);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setState(src ? 'loading' : 'error');
  }
  const showPlaceholder = !src || state === 'error';
  const shown = state === 'loaded' || state === 'cached';

  return (
    <div
      ref={nearRef}
      className={cn(
        'relative overflow-hidden bg-surface-2',
        aspect,
        torn && 'torn-bottom',
        className,
      )}
      style={style}
    >
      {showPlaceholder ? (
        <>
          <Placeholder caption={caption} tone={tone} silhouette={silhouette} />
          <span role="img" aria-label={alt} className="absolute inset-0" />
        </>
      ) : (
        <>
          {!shown &&
            (placeholderSrc ? (
              <img
                src={placeholderSrc}
                alt=""
                aria-hidden
                className={cn('absolute inset-0 h-full w-full object-cover', imgClassName)}
              />
            ) : (
              !loadWhenNear && <Skeleton className="absolute inset-0" />
            ))}
          {near && (
            <img
              ref={(el) => {
                if (el?.complete && el.naturalWidth > 0) {
                  setState((s) => (s === 'loading' ? 'cached' : s));
                }
              }}
              src={src}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              onLoad={() => setState((s) => (s === 'cached' ? s : 'loaded'))}
              onError={() => setState('error')}
              className={cn(
                'absolute inset-0 h-full w-full object-cover',
                state !== 'cached' &&
                  (loadWhenNear
                    ? 'transition-opacity duration-200'
                    : 'transition-opacity duration-500'),
                shown ? 'opacity-100' : 'opacity-0',
                treatment === 'duotone' && 'grayscale contrast-125',
                imgClassName,
              )}
            />
          )}
          {treatment === 'duotone' && (
            <span
              aria-hidden
              className="absolute inset-0 mix-blend-screen"
              style={{ background: DUOTONE_TINT[tone] }}
            />
          )}
          {credit && (
            <span
              aria-hidden
              data-photo-credit
              title={credit}
              className={cn(
                // Never blocks a click on the photo; readable on light and dark photos.
                'pointer-events-none absolute flex max-w-[calc(100%-0.75rem)] items-center gap-1 bg-black/65 leading-tight text-white',
                creditSize === 'lg'
                  ? 'right-2 bottom-2 px-2 py-1 text-xs sm:text-sm'
                  : 'right-1 bottom-1 px-1 py-0.5 text-[0.6rem]',
              )}
            >
              <CameraIcon className="shrink-0" />
              <span className="truncate">{credit}</span>
            </span>
          )}
        </>
      )}
    </div>
  );
}
