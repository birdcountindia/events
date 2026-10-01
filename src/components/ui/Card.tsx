import type { HTMLAttributes, ElementType } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'surface' | 'panel' | 'promo' | 'plain';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  tone?: Tone;
  /** Lifts on hover. Use only when the whole card is a link target. */
  interactive?: boolean;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
}

const TONES: Record<Tone, string> = {
  surface: 'bg-surface text-ink',
  panel: 'bg-panel text-panel-ink',
  promo: 'bg-promo text-promo-ink',
  plain: 'bg-transparent',
};

const SHADOWS = {
  none: '',
  sm: 'shadow-brut-sm',
  md: 'shadow-brut',
  lg: 'shadow-brut-lg',
};

export function Card({
  as: Tag = 'div',
  tone = 'surface',
  interactive,
  shadow = 'md',
  className,
  ...rest
}: CardProps) {
  return (
    <Tag
      className={cn(
        'relative border-2 border-line',
        TONES[tone],
        SHADOWS[shadow],
        interactive &&
          'transition-[transform,box-shadow] duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-brut-lg focus-within:-translate-y-1',
        className,
      )}
      {...rest}
    />
  );
}
