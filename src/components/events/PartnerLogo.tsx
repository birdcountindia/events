import { cn } from '@/lib/cn';
import type { Partner } from '@/api/types';

/**
 * A partner's supplied logo, whole (object-contain keeps its shape), with the
 * organisation named in the alt text. Without a logo it renders nothing: the
 * name beside it stands alone rather than behind a made-up mark.
 */
export function PartnerLogo({ partner, size = 'md' }: { partner: Partner; size?: 'sm' | 'md' }) {
  if (!partner.logo) return null;
  return (
    <img
      src={partner.logo}
      alt={`${partner.name} logo`}
      width={500}
      height={500}
      loading="lazy"
      decoding="async"
      className={cn(size === 'sm' ? 'size-12' : 'size-24', 'shrink-0 object-contain')}
    />
  );
}
