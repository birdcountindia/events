import { MenuIcon } from '@/components/icons';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { GlobalSearch } from './GlobalSearch';
import { NotificationsMenu } from './NotificationsMenu';
import { ProfileMenu } from './ProfileMenu';

interface TopBarProps {
  onOpenMenu: () => void;
  menuOpen: boolean;
}

export function TopBar({ onOpenMenu, menuOpen }: TopBarProps) {
  return (
    <header className="relative z-30 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-5">
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onOpenMenu}
          className="grid size-10 shrink-0 place-items-center border-2 border-line bg-surface md:hidden"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
        >
          <MenuIcon className="size-5" />
        </button>
        <div className="sm:hidden">
          <Logo compact />
        </div>
        <div className="hidden sm:block md:hidden">
          <Logo className="[&_span]:text-lg" />
        </div>

        <p
          className="hidden min-w-0 flex-1 items-center gap-4 text-[0.8rem] font-medium tracking-[0.08em] uppercase xl:flex"
          aria-label="People, birds, better tomorrows"
        >
          <span className="shrink-0">
            People{' '}
            <span aria-hidden className="mx-1.5">
              /
            </span>{' '}
            Birds{' '}
            <span aria-hidden className="mx-1.5">
              /
            </span>{' '}
            Better tomorrows
          </span>
          <span aria-hidden className="h-px max-w-80 flex-1 bg-ink/70" />
        </p>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <GlobalSearch />
          <span aria-hidden className="hidden h-7 w-px bg-hairline sm:block" />
          <ThemeToggle />
          <NotificationsMenu />
          <div className="hidden sm:block">
            <ProfileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
