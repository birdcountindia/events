import { useCallback, useId, useRef, useState } from 'react';
import { useDismiss } from '@/hooks/useDismiss';

/** Profile avatar. Accounts arrive with the EPE backend; for now it explains that. */
export function ProfileMenu() {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        aria-label="Profile"
        className="grid size-10 place-items-center overflow-hidden rounded-full border-2 border-line bg-mustard-soft"
      >
        <svg viewBox="0 0 40 40" aria-hidden className="size-full">
          <circle cx="20" cy="15" r="7" fill="var(--ink)" opacity="0.85" />
          <path d="M6 38c2-8 7-12 14-12s12 4 14 12" fill="var(--ink)" opacity="0.85" />
        </svg>
      </button>
      {open && (
        <div
          id={id}
          className="absolute top-[calc(100%+8px)] right-0 z-50 w-64 border-2 border-line bg-surface p-4 shadow-brut"
        >
          <p className="font-display text-base">Hello, birder!</p>
          <p className="mt-1 text-sm text-muted">
            Sign-in for organisers and coordinators will arrive with the EPE backend.
          </p>
        </div>
      )}
    </div>
  );
}
