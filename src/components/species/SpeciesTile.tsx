import type { SpeciesSummary } from '@/api/types';
import { cn } from '@/lib/cn';
import { BirdImage } from '@/components/media/BirdImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { CONTRIBUTOR_UNKNOWN, photoCredit, photoForSpecies } from '@/content/speciesPhotos';
import { speciesLinks } from '@/lib/externalLinks';

/** The species photos are 480×320 / 960×640 (3:2): frames match so nothing is cropped. */
const SPECIES_PHOTO_ASPECT = 'aspect-[3/2]';

interface SpeciesTileProps {
  species: SpeciesSummary;
  /** Links to the species' SoIB/Birds of the World and eBird pages (default true). */
  showLinks?: boolean;
  /** Show the scientific name under the common name (default true). */
  showScientific?: boolean;
  /** Small status label under the name (e.g. "IUCN: VU"). */
  badge?: string | null;
  /** Tailwind aspect utility for the photo (default 3:2, the species photos' shape). */
  imageAspect?: string;
  /** Long grids: fetch the photo only when it nears the viewport (see BirdImage). */
  loadWhenNear?: boolean;
  /** Makes the photo a button that opens a closer look (e.g. a lightbox). */
  onOpen?: () => void;
  className?: string;
}

/**
 * Photo tile: image (with the photographer's name on it), common name and
 * scientific name. The credit comes from the photo library's contributor sheet.
 */
export function SpeciesTile({
  species,
  showScientific = true,
  showLinks = true,
  badge,
  imageAspect = SPECIES_PHOTO_ASPECT,
  loadWhenNear,
  onOpen,
  className,
}: SpeciesTileProps) {
  // No photo from the data: use the species photo library (with its credit).
  const library = species.image?.src ? undefined : photoForSpecies(species);
  const src = species.image?.src ?? library?.thumb;
  // Photographer: from the photo attached to the species, or the library photo.
  const hasPhoto = Boolean(src);
  const contributor = species.image?.src ? species.image.credit : library?.contributor;
  const scientificName = species.scientificName || library?.scientificName;
  // SoIB factsheet (or Birds of the World) and eBird, when the eBird code is known.
  const links = showLinks ? speciesLinks(species) : [];
  const image = (
    <BirdImage
      src={src}
      alt={species.image?.alt ?? species.commonName}
      silhouette={species.image?.placeholder?.silhouette}
      tone={species.image?.placeholder?.tone}
      aspect={imageAspect}
      loadWhenNear={loadWhenNear}
      credit={contributor}
      imgClassName={
        onOpen ? 'transition-[opacity,transform] duration-300 group-hover:scale-105' : undefined
      }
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
      </div>
      <figcaption className="mt-2">
        <span
          className="line-clamp-2 text-[0.8rem] leading-tight font-semibold"
          title={species.commonName}
        >
          {species.commonName}
        </span>
        {showScientific && scientificName && (
          <span className="mt-0.5 line-clamp-2 text-[0.7rem] leading-tight text-muted italic">
            ({scientificName})
          </span>
        )}
        {hasPhoto &&
          (contributor ? (
            // Shown on the photo; stated here once for screen readers.
            <span className="sr-only">{photoCredit(contributor)}</span>
          ) : (
            <span className="mt-1 block text-[0.68rem] leading-tight text-muted">
              {CONTRIBUTOR_UNKNOWN}
            </span>
          ))}
        {links.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-x-2 text-[0.68rem] leading-tight font-semibold">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-hairline underline-offset-2 hover:decoration-current"
                aria-label={`${l.label}: ${species.commonName} (opens in a new tab)`}
              >
                {l.label} ↗
              </a>
            ))}
          </span>
        )}
        {badge && (
          <span className="mt-1 inline-block border border-hairline bg-surface-2 px-1.5 py-0.5 text-[0.65rem] font-bold tracking-wide uppercase">
            {badge}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export function SpeciesTileSkeleton({
  imageAspect = SPECIES_PHOTO_ASPECT,
}: {
  imageAspect?: string;
}) {
  return (
    <div>
      <Skeleton className={cn(imageAspect, 'w-full')} />
      <Skeleton className="mt-2 h-3 w-3/4" />
      <Skeleton className="mt-1 h-3 w-1/2" />
    </div>
  );
}
