import type { SVGProps } from 'react';

/**
 * Hand-drawn ink doodles. Purely decorative: always aria-hidden, and placed
 * beside content, never over numbers, charts or map regions.
 */
type DoodleProps = SVGProps<SVGSVGElement>;

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
};

/** Three short "energy" strokes, used after section titles. */
export const Sparks = (p: DoodleProps) => (
  <svg viewBox="0 0 24 24" strokeWidth={2.2} {...base} {...p}>
    <path d="M5 4.5 8 7.5M3.5 12h4.2M5 19.5l3-3" />
  </svg>
);

/** Two small birds in flight. */
export const FlyingBirds = (p: DoodleProps) => (
  <svg viewBox="0 0 64 32" strokeWidth={2} {...base} {...p}>
    <path d="M4 16c4-5 8-5 11 0 3-6 8-7 12-3" />
    <path d="M34 9c3-3.5 6-3.5 8 0 2.5-4 6-4.5 9-2" />
  </svg>
);

export const Binoculars = (p: DoodleProps) => (
  <svg viewBox="0 0 48 32" strokeWidth={2} {...base} {...p}>
    <circle cx="12" cy="21" r="8" />
    <circle cx="36" cy="21" r="8" />
    <path d="M18 14 20 5h8l2 9M20 21h8M6 15l3-8h6M42 15l-3-8h-6" />
  </svg>
);

export const Feather = (p: DoodleProps) => (
  <svg viewBox="0 0 32 48" strokeWidth={1.8} {...base} {...p}>
    <path d="M16 46V12M16 4c8 6 10 18 4 30l-4 4-4-4C6 22 8 10 16 4Z" />
    <path d="M16 18l5-4M16 25l6-4M16 32l5-3M16 18l-5-4M16 25l-6-4M16 32l-5-3" />
  </svg>
);

export const PinDoodle = (p: DoodleProps) => (
  <svg viewBox="0 0 32 40" strokeWidth={2} {...base} {...p}>
    <path d="M16 37s-11-11-11-19a11 11 0 0 1 22 0c0 8-11 19-11 19Z" />
    <circle cx="16" cy="17" r="4" />
  </svg>
);

/** North arrow for maps (placed in the frame, outside the map regions). */
export const NorthArrow = (p: DoodleProps) => (
  <svg viewBox="0 0 24 40" strokeWidth={2} {...base} {...p}>
    <path d="M7 14V4l10 10V4" />
    <path d="M12 38V20M6 28l6-8 6 8" />
  </svg>
);

/** A loose star / cross scribble. */
export const Scribble = (p: DoodleProps) => (
  <svg viewBox="0 0 40 40" strokeWidth={2} {...base} {...p}>
    <path d="M8 30 32 8M12 8l20 26M6 20c8-2 18-1 28 1" />
  </svg>
);

export type ArrowDirection = 'down-left' | 'down-right' | 'up-right' | 'right' | 'left' | 'down';

const ARROWS: Record<ArrowDirection, { d: string; head: string }> = {
  'down-left': { d: 'M50 6C52 26 40 40 12 44', head: 'M20 36l-8 8 10 4' },
  'down-right': { d: 'M8 6c-2 20 10 34 38 38', head: 'M38 36l8 8-10 4' },
  'up-right': { d: 'M6 44C14 26 28 14 48 10', head: 'M38 6l10 4-6 9' },
  right: { d: 'M4 30c14-10 30-12 46-4', head: 'M42 18l8 8-10 3' },
  left: { d: 'M52 26C38 16 22 14 6 22', head: 'M14 14 6 22l10 4' },
  down: { d: 'M28 4c-8 14-8 28 0 42', head: 'M20 38l8 8 6-9' },
};

/** Hand-drawn arrow for margin notes. */
export function HandArrow({
  direction = 'down-left',
  ...p
}: DoodleProps & { direction?: ArrowDirection }) {
  const a = ARROWS[direction];
  return (
    <svg viewBox="0 0 56 52" strokeWidth={2} {...base} {...p}>
      <path d={a.d} />
      <path d={a.head} />
    </svg>
  );
}
