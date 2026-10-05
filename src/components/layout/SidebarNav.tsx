import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { isNavActive, SIDEBAR_NAV } from './navItems';

const MARKER_CLIP = 'polygon(0 6%, 40% 0, 100% 8%, 97% 50%, 100% 94%, 60% 100%, 2% 96%, 0 50%)';

/** Sidebar links; the current page gets the mustard marker block. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Main">
      <ul className="flex flex-col gap-1.5">
        {SIDEBAR_NAV.map(({ to, label, icon: Icon }) => {
          const active = isNavActive(to, pathname);
          return (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex items-center gap-3.5 py-2.5 pr-4 pl-4 text-[0.95rem] font-medium text-ink transition-colors',
                  !active && 'hover:bg-surface-2',
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-mustard dark:bg-[#4f8a5e]"
                    style={{ clipPath: MARKER_CLIP }}
                  />
                )}
                <Icon
                  className={cn(
                    'relative size-[1.35rem] shrink-0',
                    active && 'text-on-accent dark:text-ink',
                  )}
                />
                <span
                  className={cn('relative', active && 'font-semibold text-on-accent dark:text-ink')}
                >
                  {label}
                </span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
