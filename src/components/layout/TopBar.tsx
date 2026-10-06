import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { MenuIcon } from '@/components/icons';
import { BCI_WEBSITE, Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { GlobalSearch } from './GlobalSearch';
import { isNavActive, PRIMARY_NAV } from './navItems';
import { SIDEBAR_ID } from './Sidebar';

interface TopBarProps {
  onOpenMenu: () => void;
  menuOpen: boolean;
}

/**
 * Header: sidebar toggle, BCI logo, all sections, search, theme. The section
 * links sit inline from 1280px; below that they wrap onto a second row
 * (scrollable sideways on phones) so they stay visible on every page.
 */
export function TopBar({ onOpenMenu, menuOpen }: TopBarProps) {
  const { pathname } = useLocation();
  return (
    <header className="relative z-30 border-b border-hairline px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:gap-x-5">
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
        {/* Header logo goes to the main BCI website. */}
        <Logo href={BCI_WEBSITE} imageClassName="h-10 sm:h-12" />

        <nav
          aria-label="Primary"
          className="order-last -mx-4 w-[calc(100%+2rem)] overflow-x-auto border-t border-hairline px-3 pt-1.5 [scrollbar-width:none] sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-5 xl:order-none xl:mx-0 xl:w-auto xl:overflow-visible xl:border-0 xl:p-0"
        >
          <ul className="flex items-center gap-0.5 text-sm whitespace-nowrap">
            {PRIMARY_NAV.map(({ to, label }, i) => {
              const active = isNavActive(to, pathname);
              return (
                <li key={to} className="flex shrink-0 items-center gap-0.5">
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
