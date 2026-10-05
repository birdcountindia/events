import { cn } from '@/lib/cn';
import { LogoMark } from './Logo';

export const BCI_SHORT_INFO =
  'A collaborative partnership of organisations and groups working to increase our collective knowledge of the distribution and population of Indian birds.';

/**
 * BCI identity on one horizontal line:
 * [logo]  Bird Count India — short information about BCI
 * (text wraps naturally on narrow screens; it never stacks the name above it).
 */
export function BrandLine({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  return (
    <p
      className={cn(
        'flex items-start gap-3',
        size === 'sm' ? 'text-sm' : 'text-[0.95rem]',
        className,
      )}
    >
      <LogoMark className={cn('shrink-0 text-ink', size === 'sm' ? 'mt-0.5 h-6 w-7' : 'h-7 w-8')} />
      <span className="min-w-0 leading-relaxed">
        <strong className="text-ink">Bird Count India</strong>
        <span aria-hidden className="mx-2 text-muted">
          —
        </span>
        <span className="text-muted">{BCI_SHORT_INFO}</span>
      </span>
    </p>
  );
}
