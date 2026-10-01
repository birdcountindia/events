import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { HandArrow, type ArrowDirection } from './doodles';

interface HandNoteProps {
  children: ReactNode;
  arrow?: ArrowDirection;
  /** Where the arrow sits relative to the text. */
  arrowPlacement?: 'before' | 'after' | 'below';
  rotate?: number;
  className?: string;
}

/**
 * A handwritten margin note ("Growing every year!"). Annotation only: it repeats
 * nothing essential, so it is hidden from screen readers by default.
 */
export function HandNote({
  children,
  arrow,
  arrowPlacement = 'after',
  rotate = -6,
  className,
}: HandNoteProps) {
  const arrowEl = arrow && <HandArrow direction={arrow} className="h-9 w-10 shrink-0" />;
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none flex select-none font-hand text-xl leading-[0.95] text-ink',
        arrowPlacement === 'below' ? 'flex-col items-start' : 'items-end gap-1',
        className,
      )}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {arrowPlacement === 'before' && arrowEl}
      <span className="whitespace-pre-line">{children}</span>
      {arrowPlacement !== 'before' && arrowEl}
    </div>
  );
}
