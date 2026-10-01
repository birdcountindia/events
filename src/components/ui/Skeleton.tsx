import { cn } from '@/lib/cn';

interface SkeletonProps {
  className?: string;
}

/** Shimmering placeholder block. Hidden from assistive tech; wrap groups in a status region. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'relative block overflow-hidden bg-surface-2',
        'after:absolute after:inset-0 after:-translate-x-full after:animate-[shimmer_1.4s_infinite]',
        'after:bg-gradient-to-r after:from-transparent after:via-white/25 after:to-transparent dark:after:via-white/5',
        className,
      )}
    />
  );
}

/** Announces loading to screen readers while showing skeleton children. */
export function LoadingRegion({
  label = 'Loading',
  children,
  className,
}: {
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  );
}
