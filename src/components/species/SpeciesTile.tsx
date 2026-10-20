import type { SpeciesSummary } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { BirdImage } from '@/components/media/BirdImage';
import { Skeleton } from '@/components/ui/Skeleton';

interface SpeciesTileProps {
  species: SpeciesSummary;
  rank?: number;
  /** Label for the count, e.g. "checklists". */
  countLabel?: string;
  /** Show the scientific name under the common name (default true). */
  showScientific?: boolean;
  /** Small status label under the name (e.g. "IUCN: VU"). */
  badge?: string | null;
  /** Tailwind aspect utility for the photo (default 5:4). */
  imageAspect?: string;
  /** Photo credit line under the names, e.g. "Photo: Marco Valentini". */
  credit?: string | null;
  /** Leave out the count line when the count is unknown (instead of showing "—"). */
  hideMissingCount?: boolean;
  /** Makes the photo a button that opens a closer look (e.g. a lightbox). */
  onOpen?: () => void;
  className?: string;
}

/** Ranked photo tile: image, common name, scientific name, count. */
export function SpeciesTile({
  species,
  rank,
  countLabel = 'checklists',
  showScientific = true,
  badge,
  imageAspect = 'aspect-[5/4]',
  hideMissingCount,
  credit,
  onOpen,
  className,
}: SpeciesTileProps) {
  const image = (
    <BirdImage
      src={species.image?.src}
      alt={species.image?.alt ?? species.commonName}
      silhouette={species.image?.placeholder?.silhouette}
      tone={species.image?.placeholder?.tone}
      aspect={imageAspect}
      imgClassName={onOpen ? 'transition-transform duration-300 group-hover:scale-105' : undefined}
    />
  );
  return (
    <figure className={cn('m-0 min-w-0', className)}>
      <div className="relative border-2 border-line">
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            className="group block w-full cursor-zoom-in"
            aria-label={`Enlarge photo: ${species.commonName}`}
          >
            {image}
          </button>
        ) : (
          image
        )}
        {rank !== undefined && (
          <span className="absolute top-1.5 left-1.5 grid size-6 place-items-center rounded-full border-2 border-line bg-surface text-xs font-bold">
            <span className="sr-only">Rank </span>
            {rank}
          </span>
        )}
      </div>
      <figcaption className="mt-2">
        <span
          className="line-clamp-2 text-[0.8rem] leading-tight font-semibold"
          title={species.commonName}
        >
          {species.commonName}
        </span>
        {showScientific && species.scientificName && (
          <span className="mt-0.5 line-clamp-2 text-[0.7rem] leading-tight text-muted italic">
            ({species.scientificName})
          </span>
        )}
        {credit && (
          <span
            className="mt-1 block truncate text-[0.68rem] leading-tight text-muted"
            title={credit}
          >
            {credit}
          </span>
        )}
        {badge && (
          <span className="mt-1 inline-block border border-hairline bg-surface-2 px-1.5 py-0.5 text-[0.65rem] font-bold tracking-wide uppercase">
            {badge}
          </span>
        )}
        {!(hideMissingCount && species.checklists == null) && (
          <span className="mt-1 block font-display text-lg tabular !leading-none">
            {formatNumber(species.checklists)}
            <span className="sr-only"> {countLabel}</span>
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export function SpeciesTileSkeleton({ imageAspect = 'aspect-[5/4]' }: { imageAspect?: string }) {
  return (
    <div>
      <Skeleton className={cn(imageAspect, 'w-full')} />
      <Skeleton className="mt-2 h-3 w-3/4" />
      <Skeleton className="mt-1 h-3 w-1/2" />
      <Skeleton className="mt-2 h-5 w-12" />
    </div>
  );
}
