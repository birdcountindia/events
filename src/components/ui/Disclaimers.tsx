import { cn } from '@/lib/cn';
import { useToday } from '@/hooks/queries';
import { ExternalLink } from '@/components/ui/ExternalLink';

/**
 * Bottom-of-page note for pages showing figures from eBird: what the numbers
 * are, that they can change, and the eBird citation.
 */
export function DataDisclaimer({ className }: { className?: string }) {
  const year = useToday().slice(0, 4);
  return (
    <aside
      aria-label="About the data"
      className={cn('border-t-2 border-line pt-4 text-xs leading-relaxed text-muted', className)}
      data-disclaimer="data"
    >
      <h2 className="mb-1 text-xs font-bold tracking-wide text-ink uppercase">About the data</h2>
      <p className="mb-1.5 font-semibold text-ink" data-disclaimer-accuracy>
        These numbers are not exact and may change. Checklists can be submitted, edited, reviewed or
        removed after a count ends, so totals may differ slightly from those published elsewhere or
        later.
      </p>
      <p>
        Counts, species lists and maps on this page are Bird Count India’s analysis of checklists
        that birdwatchers submitted to eBird during each count, as of the date shown. They describe
        what participants reported and where they went birding, not complete bird populations.
      </p>
      <p className="mt-1.5">
        Source: eBird. {year}. eBird: An online database of bird distribution and abundance [web
        application]. eBird, Cornell Lab of Ornithology, Ithaca, New York. Available:{' '}
        <ExternalLink href="https://ebird.org">www.ebird.org</ExternalLink>.
      </p>
      <p className="mt-1.5">
        Bird photographs: Macaulay Library at the Cornell Lab of Ornithology,{' '}
        <ExternalLink href="https://www.macaulaylibrary.org/">macaulaylibrary.org</ExternalLink>. ©
        their photographers.
      </p>
    </aside>
  );
}

/** Note under a map: boundaries are indicative; colours and points show reporting. */
export function MapDisclaimer({ className }: { className?: string }) {
  return (
    <p className={cn('text-[0.7rem] leading-snug text-muted', className)} data-disclaimer="map">
      Map for illustration only. Boundaries are indicative and not necessarily accurate or
      authoritative, and imply no official position. Colours and points show where eBird checklists
      were reported during the count, not everywhere the birds occur.
    </p>
  );
}

/** "A, B and C" */
const listNames = (names: string[]) =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/**
 * Rights note under a group of photos: names every photographer shown, with
 * "All rights reserved". `credits` holds one entry per photo (null = the
 * photographer isn't known). Renders nothing for no photos.
 */
export function PhotoRights({
  credits,
  className,
}: {
  credits: (string | null | undefined)[];
  className?: string;
}) {
  if (credits.length === 0) return null;
  const names = [...new Set(credits.filter((c): c is string => Boolean(c)))];
  const unknown = credits.filter((c) => !c).length;
  return (
    <p className={cn('text-[0.7rem] leading-snug text-muted', className)} data-disclaimer="photos">
      {names.length > 0 && (
        <>
          Photos © {listNames(names)} / Macaulay Library at the Cornell Lab of Ornithology. All
          rights reserved by the {names.length === 1 ? 'photographer' : 'photographers'}; not to be
          reused without their permission.
        </>
      )}
      {unknown > 0 &&
        ` ${unknown === 1 ? 'One photo has' : `${unknown} photos have`} no photographer on record${
          names.length ? '' : '; all rights reserved by the photographer'
        }.`}
    </p>
  );
}
