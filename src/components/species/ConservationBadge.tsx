import type { ConservationLogo } from '@/content/conservationLogos';
import { cn } from '@/lib/cn';

const SIZE = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
} as const;

/**
 * One supplied conservation logo at a fixed square size (the logos are all
 * square). Renders nothing without a logo, so unknown statuses show no mark.
 * `decorative` hides it from screen readers when the same words sit beside it.
 */
export function ConservationBadge({
  logo,
  size = 'md',
  decorative = false,
  className,
}: {
  logo: ConservationLogo | null;
  size?: keyof typeof SIZE;
  decorative?: boolean;
  className?: string;
}) {
  if (!logo) return null;
  return (
    <img
      src={logo.src}
      alt={decorative ? '' : logo.label}
      title={logo.label}
      width={32}
      height={32}
      loading="lazy"
      decoding="async"
      className={cn(SIZE[size], 'shrink-0 object-contain', className)}
    />
  );
}
