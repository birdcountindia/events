import type { SVGProps } from 'react';
import { cn } from '@/lib/cn';
import type { SilhouetteKind } from '@/api/types';

/**
 * Original flat bird illustrations (no third-party artwork). Characters are
 * small editorial annotations; silhouettes are used by image placeholders.
 */
type Props = SVGProps<SVGSVGElement>;

const hidden = { 'aria-hidden': true, focusable: false } as const;

/** Perched Common Kingfisher on a twig, facing right. */
export function KingfisherCharacter(p: Props) {
  return (
    <svg viewBox="0 0 220 200" {...hidden} {...p}>
      <path
        d="M6 176c40-10 92-18 150-22 22-2 40-6 58-14"
        stroke="#5a4632"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M150 156c8-6 18-8 28-6"
        stroke="#5a4632"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* tail */}
      <path d="M62 140 34 190l14 4 30-46Z" fill="#1f5f8f" />
      {/* belly */}
      <path
        d="M78 96c-14 18-16 46-2 62 12 12 32 10 44-4 14-16 14-44 2-62-12-14-32-14-44 4Z"
        fill="#e8832a"
      />
      {/* back + wing */}
      <path
        d="M96 52c-26 6-42 34-40 66 2 22 10 36 22 42 2-28 14-56 36-76 8-8 6-26-18-32Z"
        fill="#2f7fb8"
      />
      <path
        d="M70 92c8 4 16 4 24 0M66 106c9 4 18 4 27 0M66 120c8 3 16 3 24 0"
        stroke="#4fb0e0"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {/* head */}
      <circle cx="112" cy="58" r="30" fill="#2f7fb8" />
      <path
        d="M90 44c8-10 22-14 34-10M92 54c8-8 20-10 30-8"
        stroke="#4fb0e0"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="124" cy="68" rx="13" ry="8" fill="#e8832a" />
      <ellipse cx="114" cy="84" rx="9" ry="6" fill="#f8f3e6" />
      {/* eye */}
      <circle cx="122" cy="54" r="5" fill="#1a1a17" />
      <circle cx="123.6" cy="52.4" r="1.6" fill="#fff" />
      {/* bill */}
      <path d="M136 52 212 64l-76 10Z" fill="#1a1a17" />
      {/* feet */}
      <path d="M98 160v10M110 158v10" stroke="#d9553f" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Oriental Magpie-Robin standing, tail cocked. */
export function MagpieRobinCharacter({ className, ...p }: Props) {
  return (
    // A faint light outline keeps the black bird visible on the dark theme.
    <svg
      viewBox="0 0 200 180"
      {...hidden}
      {...p}
      className={cn('dark:drop-shadow-[0_0_1.5px_rgba(239,231,211,0.85)]', className)}
    >
      <path
        d="M20 170h160"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
      />
      {/* tail */}
      <path d="M54 102 8 52l10-6 50 44Z" fill="#1a1a17" />
      <path d="M14 52 8 52l4 6Z" fill="#f8f3e6" />
      {/* body */}
      <path
        d="M58 92c10-20 40-30 66-22 22 6 32 22 30 40-2 20-22 34-48 34-30 0-56-22-48-52Z"
        fill="#f4f0e6"
      />
      <path
        d="M58 92c10-20 40-30 66-22 10 3 18 8 22 14-24-4-50 4-66 24-8-4-16-10-22-16Z"
        fill="#1a1a17"
      />
      <path
        d="M74 98c18-4 38-4 56 2"
        stroke="#f8f3e6"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* head */}
      <circle cx="140" cy="62" r="22" fill="#1a1a17" />
      <circle cx="148" cy="56" r="3.5" fill="#f8f3e6" />
      <circle cx="148.6" cy="56" r="1.8" fill="#1a1a17" />
      <path d="M160 60 186 66l-26 6Z" fill="#1a1a17" />
      {/* legs */}
      <path
        d="M100 142v26M116 140v28M94 168h12M110 168h12"
        stroke="#5e5a4e"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Each silhouette: a filled body path plus optional stroked details (legs, perch, crest). */
const SILHOUETTES: Record<SilhouetteKind, { body: string; detail?: string }> = {
  perched: {
    body: 'M14 84 36 64C40 52 50 42 60 36 62 30 68 27 74 29 78 31 80 34 80 36L90 39 80 42C80 50 76 60 68 68 60 74 50 76 44 74L20 90Z',
    detail: 'M54 74 52 85M61 72 61 85M30 87 92 82',
  },
  kingfisher: {
    body: 'M30 86 40 66C38 54 44 44 52 40 52 30 60 24 68 25 74 26 78 30 79 34L98 40 79 43C78 52 72 60 64 66 58 72 50 74 44 74L36 90Z',
    detail: 'M52 74 51 84M58 72 58 84M28 86 92 80',
  },
  wader: {
    body: 'M12 50C24 44 36 40 50 40 54 32 60 28 66 29 72 30 75 34 75 38L90 42 75 44C74 48 70 52 64 54 58 60 46 62 36 60 28 58 20 55 12 50Z',
    detail: 'M46 60 42 88M54 60 58 88M37 88H46M54 88H63',
  },
  peacock: {
    body: 'M60 24C64 22 68 24 68 28 68 32 66 34 64 36 66 42 68 50 66 58 64 66 58 70 52 72L10 92 8 86 42 68C40 60 44 50 52 44 54 40 56 36 56 32L52 30Z',
    detail: 'M60 22 58 14M62.5 22 63 13M65 23 68 15M56 72 54 88M61 70 62 88',
  },
  crow: {
    body: 'M12 80 32 66C34 54 42 44 54 40 58 32 66 30 72 32 76 34 78 36 78 38L93 44 78 46C76 54 70 62 62 66 54 72 44 74 36 72L16 86Z',
    detail: 'M50 72 48 84M57 70 57 84M26 85 90 80',
  },
  flying: {
    body: 'M6 52C20 48 32 40 40 28 44 36 46 42 46 48 50 44 56 42 62 42L84 30 74 44C80 46 86 46 92 44 84 54 72 58 60 58 54 64 44 68 32 66L22 60Z',
  },
};

export function BirdSilhouette({ kind = 'perched', ...p }: Props & { kind?: SilhouetteKind }) {
  const { body, detail } = SILHOUETTES[kind];
  return (
    <svg viewBox="0 0 100 100" {...hidden} {...p}>
      <path d={body} fill="currentColor" />
      {detail && (
        <path
          d={detail}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}
