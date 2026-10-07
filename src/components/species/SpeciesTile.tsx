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
  className?: string;
}

/** Ranked photo tile: image, common name, scientific name, count. */
export function SpeciesTile({
  species,
  rank,
  countLabel = 'checklists',
  showScientific = true,
  badge,
  className,
}: SpeciesTileProps) {
  return (
    <figure className={cn('m-0 min-w-0', className)}>
      <div className="relative border-2 border-line">
        <BirdImage
          src={species.image?.src}
          alt={species.image?.alt ?? species.commonName}
          silhouette={species.image?.placeholder?.silhouette}
          tone={species.image?.placeholder?.tone}
          aspect="aspect-[5/4]"
        />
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
        {showScientific && (
          <span className="mt-0.5 line-clamp-2 text-[0.7rem] leading-tight text-muted italic">
            ({species.scientificName})
          </span>
        )}
        {badge && (
          <span className="mt-1 inline-block border border-hairline bg-surface-2 px-1.5 py-0.5 text-[0.65rem] font-bold tracking-wide uppercase">
            {badge}
          </span>
        )}
        <span className="mt-1 block font-display text-lg tabular !leading-none">
          {formatNumber(species.checklists)}
          <span className="sr-only"> {countLabel}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function SpeciesTileSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[5/4] w-full" />
      <Skeleton className="mt-2 h-3 w-3/4" />
      <Skeleton className="mt-1 h-3 w-1/2" />
      <Skeleton className="mt-2 h-5 w-12" />
    </div>
  );
}
