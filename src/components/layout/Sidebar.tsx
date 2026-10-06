import { useRef } from 'react';
import { cn } from '@/lib/cn';
import { CloseIcon } from '@/components/icons';
import { KingfisherCharacter } from '@/components/collage/birds';
import { HandNote } from '@/components/collage/HandNote';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { Logo } from './Logo';
import { SidebarNav } from './SidebarNav';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export const SIDEBAR_ID = 'site-sidebar';

/**
 * Slide-over sidebar, toggled from the header's ☰ button on every screen size.
 * Collapsed by default, so it never takes space from the page. Focus is
 * trapped while open; Esc, the backdrop or the close button dismiss it.
 */
export function Sidebar({ open, onClose }: SidebarProps) {
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, open, onClose);

  return (
    // `invisible` (applied after the slide-out) removes the closed sidebar from the tab order.
    <div
      className={cn(
        'fixed inset-0 z-50 transition-[visibility] duration-300',
        open ? 'visible' : 'pointer-events-none invisible',
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close navigation"
        className={cn(
          'absolute inset-0 cursor-default bg-black/40 transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <div
        ref={panel}
        id={SIDEBAR_ID}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        tabIndex={-1}
        className={cn(
          'absolute inset-y-0 left-0 flex w-[min(300px,85vw)] flex-col overflow-y-auto border-r-2 border-line bg-bg px-5 py-5 shadow-brut-lg transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="mb-8 flex items-center justify-between gap-3">
          <Logo onNavigate={onClose} imageClassName="h-12" />
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center border-2 border-line bg-surface"
            aria-label="Close navigation"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <SidebarNav onNavigate={onClose} />
        <div
          aria-hidden
          className="relative mt-auto hidden h-40 pt-8 [@media(min-height:640px)]:block"
        >
          <KingfisherCharacter className="absolute bottom-0 -left-3 h-32 -rotate-3" />
          <HandNote
            className="absolute top-4 right-0 text-[1.05rem]"
            rotate={-10}
            arrow="down-left"
            arrowPlacement="below"
          >
            {'More birds\nMore data\nBetter\nconservation'}
          </HandNote>
        </div>
      </div>
    </div>
  );
}
