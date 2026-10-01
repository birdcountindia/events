import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'dark' | 'alt' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  block?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-mustard text-on-accent border-line shadow-brut-sm',
  dark: 'bg-cta text-cta-ink border-line shadow-brut-sm',
  alt: 'bg-cta-alt text-cta-alt-ink border-line shadow-brut-sm',
  outline: 'bg-surface text-ink border-line shadow-brut-sm',
  ghost: 'bg-transparent text-ink border-transparent shadow-none hover:bg-surface-2',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 text-xs gap-2',
  md: 'min-h-11 px-5 text-sm gap-2.5',
  lg: 'min-h-14 px-6 text-lg gap-3',
};

/** Shared by <Button>, <ButtonLink> and anything else that should look like a button. */
export function buttonClasses({ variant = 'dark', size = 'md', block }: ButtonStyleProps = {}) {
  return cn(
    'inline-flex items-center justify-center border-2 font-display !tracking-wide !leading-none select-none',
    'transition-[transform,box-shadow,background-color] duration-150 ease-out',
    variant !== 'ghost' &&
      'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    block && 'w-full',
  );
}
