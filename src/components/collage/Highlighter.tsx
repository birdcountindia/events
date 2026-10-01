import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface HighlighterProps {
  children: ReactNode;
  className?: string;
  /** Box-decoration-break keeps the stroke per line when text wraps. */
  as?: 'span' | 'p' | 'strong';
}

/** A mustard marker stroke behind a key phrase. */
export function Highlighter({ children, className, as: Tag = 'span' }: HighlighterProps) {
  return (
    <Tag
      className={cn(
        'font-display box-decoration-clone px-2 py-0.5 text-on-accent',
        '[background:linear-gradient(100deg,transparent_0.4em,var(--mustard)_0.5em,var(--mustard)_calc(100%-0.6em),transparent_calc(100%-0.45em))_0_0.12em/100%_88%_no-repeat]',
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** A full-width torn mustard banner (as under the summary panel's tagline). */
export function MarkerBanner({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn('bg-mustard px-6 py-2.5 text-center text-on-accent font-display', className)}
      style={{
        clipPath:
          'polygon(1% 18%, 8% 6%, 30% 10%, 55% 2%, 78% 8%, 97% 0, 100% 40%, 98% 78%, 92% 96%, 70% 90%, 46% 100%, 22% 92%, 4% 100%, 0 62%)',
      }}
    >
      {children}
    </div>
  );
}
