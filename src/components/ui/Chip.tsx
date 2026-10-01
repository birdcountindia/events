import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type ChipTone =
  | 'ongoing'
  | 'upcoming'
  | 'past'
  | 'date'
  | 'neutral'
  | 'outline'
  | 'forest'
  | 'live';

const TONES: Record<ChipTone, string> = {
  ongoing: 'bg-[var(--chip-ongoing)] text-[var(--chip-ongoing-ink)]',
  upcoming: 'bg-[var(--chip-upcoming)] text-[var(--chip-upcoming-ink)]',
  past: 'bg-[var(--chip-past)] text-[var(--chip-past-ink)]',
  date: 'bg-[var(--chip-date)] text-on-accent',
  neutral: 'bg-surface-2 text-ink',
  outline: 'bg-surface text-ink border-line',
  forest: 'bg-panel text-panel-ink',
  live: 'bg-coral text-on-accent',
};

interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: ChipTone;
  size?: 'sm' | 'md';
}

export function Chip({ tone = 'neutral', size = 'sm', className, ...rest }: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 border border-transparent font-sans font-bold uppercase leading-none tracking-wide whitespace-nowrap',
        size === 'sm' ? 'px-2 py-1 text-[0.68rem]' : 'px-2.5 py-1.5 text-xs',
        TONES[tone],
        className,
      )}
      {...rest}
    />
  );
}
