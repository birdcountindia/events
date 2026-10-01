import { cn } from '@/lib/cn';
import type { Partner } from '@/api/types';

function initials(name: string): string {
  const words = name
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 || /^[A-Z]/.test(w));
  return (
    words
      .slice(0, 3)
      .map((w) => w[0])
      .join('') || name.slice(0, 2)
  ).toUpperCase();
}

/** Partner logo, or a monogram stamp until a logo file is supplied. */
export function PartnerLogo({ partner, size = 'md' }: { partner: Partner; size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'size-10 text-xs' : 'size-14 text-sm';
  if (partner.logo) {
    return (
      <img
        src={partner.logo}
        alt=""
        loading="lazy"
        className={cn(box, 'shrink-0 border-2 border-line bg-white object-contain p-1')}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        box,
        'grid shrink-0 place-items-center rounded-full border-2 border-dashed border-line bg-surface-2 font-display tracking-wider',
      )}
    >
      {initials(partner.name)}
    </span>
  );
}
