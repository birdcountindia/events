import { cn } from '@/lib/cn';
import { BCI_WEBSITE, Logo } from './Logo';

export const BCI_SHORT_INFO =
  'A collaborative partnership of organisations and groups working to increase our collective knowledge of the distribution and population of Indian birds.';

/**
 * BCI identity on one horizontal line: [official logo] — short information about
 * BCI. The logo already carries the "Bird Count India" name. On narrow screens
 * the description wraps beside the logo; nothing stacks above it.
 */
export function BrandLine({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  return (
    <div
      className={cn(
        'flex items-center gap-4',
        size === 'sm' ? 'text-sm' : 'text-[0.95rem]',
        className,
      )}
    >
      {/* Like the header logo, this opens birdcount.in in a new tab. */}
      <Logo href={BCI_WEBSITE} imageClassName={size === 'sm' ? 'h-9 sm:h-11' : 'h-11 sm:h-14'} />
      <span aria-hidden className="h-10 w-px shrink-0 bg-hairline" />
      <p className="min-w-0 leading-relaxed text-muted">{BCI_SHORT_INFO}</p>
    </div>
  );
}
