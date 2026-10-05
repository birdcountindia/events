import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { MenuIcon } from '@/components/icons';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { GlobalSearch } from './GlobalSearch';
import { isNavActive, PRIMARY_NAV } from './navItems';
import { SIDEBAR_ID } from './Sidebar';

interface TopBarProps {
  onOpenMenu: () => void;
  menuOpen: boolean;
}

/** Header: sidebar toggle, BCI logo, primary nav (Home | Events), search, theme. */
export function TopBar({ onOpenMenu, menuOpen }: TopBarProps) {
  const { pathname } = useLocation();
  return (
    <header className="relative z-30 border-b border-hairline px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 lg:gap-5">
        <button
          type="button"
          onClick={onOpenMenu}
          className="grid size-10 shrink-0 place-items-center border-2 border-line bg-surface transition-colors hover:bg-surface-2"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          aria-controls={SIDEBAR_ID}
        >
          <MenuIcon className="size-5" />
        </button>
        <div className="xs:hidden">
          <Logo compact />
        </div>
        <div className="hidden xs:block">
          <Logo />
        </div>

        <nav aria-label="Primary" className="hidden sm:block">
          <ul className="flex items-center gap-1 text-sm">
            {PRIMARY_NAV.map(({ to, label }, i) => {
              const active = isNavActive(to, pathname);
              return (
                <li key={to} className="flex items-center gap-1">
                  {i > 0 && (
                    <span aria-hidden className="text-muted">
                      |
                    </span>
                  )}
                  <NavLink
                    to={to}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'px-2 py-1.5 font-semibold underline-offset-[6px] hover:underline',
                      active && 'underline decoration-mustard decoration-[3px]',
                    )}
                  >
                    {label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <GlobalSearch />
          <span aria-hidden className="hidden h-7 w-px bg-hairline sm:block" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
