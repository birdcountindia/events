import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

interface TapeProps {
  className?: string;
  rotate?: number;
  tone?: 'mustard' | 'blue';
  style?: CSSProperties;
}

/** A translucent strip of masking tape. Position it with absolute utility classes. */
export function Tape({ className, rotate = -4, tone = 'mustard', style }: TapeProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute block h-6 w-24 mix-blend-multiply dark:mix-blend-normal',
        className,
      )}
      style={{
        background: tone === 'mustard' ? 'var(--tape)' : 'var(--tape-alt)',
        transform: `rotate(${rotate}deg)`,
        clipPath:
          'polygon(2% 8%, 98% 0, 100% 30%, 97% 55%, 100% 92%, 3% 100%, 0 70%, 3% 45%, 0 18%)',
        ...style,
      }}
    />
  );
}
