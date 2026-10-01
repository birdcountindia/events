import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { MagpieRobinCharacter } from '@/components/collage/birds';

interface EmptyStateProps {
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

/** Friendly empty state with a small bird, as described in the design notes. */
export function EmptyState({
  title = 'Hmm… nothing here yet.',
  children,
  action,
  compact,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center border-2 border-dashed border-hairline text-center',
        compact ? 'gap-2 px-4 py-6' : 'gap-3 px-6 py-12',
        className,
      )}
    >
      <MagpieRobinCharacter className={cn('text-ink', compact ? 'h-14' : 'h-24')} />
      <p className={cn('font-display', compact ? 'text-lg' : 'text-2xl')}>{title}</p>
      {children && <div className="max-w-md text-sm text-muted">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
