import { useRef } from 'react';
import { cn } from '@/lib/cn';
import { CloseIcon } from '@/components/icons';
import { KingfisherCharacter } from '@/components/collage/birds';
import { HandNote } from '@/components/collage/HandNote';
import { Tape } from '@/components/collage/Tape';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { Logo } from './Logo';
import { SidebarNav } from './SidebarNav';

/** Full sidebar (≥1024px) and icon rail (768–1023px). */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-hairline md:flex md:w-[76px] lg:w-[228px]">
      <div className="flex h-full flex-col overflow-y-auto px-3 py-6 lg:px-5">
        <div className="mb-10 flex justify-center lg:justify-start lg:pl-1">
          <div className="hidden lg:block">
            <Logo />
          </div>
          <div className="lg:hidden">
            <Logo compact />
          </div>
        </div>
        <div className="hidden lg:block">
          <SidebarNav />
        </div>
        <div className="lg:hidden">
          <SidebarNav rail />
        </div>
        <SidebarCharacter />
      </div>
    </aside>
  );
}

function SidebarCharacter() {
  return (
    <div
      className="relative mt-auto hidden pt-10 lg:block [@media(max-height:760px)]:!hidden"
      aria-hidden
    >
      <div className="relative -ml-5 h-44">
        <KingfisherCharacter className="absolute bottom-3 left-0 h-36 -rotate-3" />
        <Tape className="bottom-0 left-6" rotate={-8} />
        <HandNote
          className="absolute top-0 right-0 text-[1.1rem]"
          rotate={-10}
          arrow="down-left"
          arrowPlacement="below"
        >
          {'More birds\nMore data\nBetter\nconservation'}
        </HandNote>
      </div>
    </div>
  );
}

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

/** Slide-over navigation for small screens. */
export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, open, onClose);

  return (
    // `invisible` (applied after the slide-out) removes the closed drawer from the tab order.
    <div
      className={cn(
        'fixed inset-0 z-50 transition-[visibility] duration-250 md:hidden',
        open ? 'visible' : 'pointer-events-none invisible',
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close navigation"
        className={cn(
          'absolute inset-0 cursor-default bg-black/45 transition-opacity duration-200',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <div
        ref={panel}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        tabIndex={-1}
        className={cn(
          'absolute inset-y-0 left-0 flex w-[min(300px,85vw)] flex-col border-r-2 border-line bg-bg px-5 py-5 transition-transform duration-250 ease-out',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="mb-8 flex items-center justify-between">
          <Logo onNavigate={onClose} />
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center border-2 border-line bg-surface"
            aria-label="Close navigation"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <SidebarNav onNavigate={onClose} />
      </div>
    </div>
  );
}
