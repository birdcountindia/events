import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { NAV_ITEMS } from './navItems';

interface SidebarNavProps {
  /** Icon-only rail (tablet). */
  rail?: boolean;
  onNavigate?: () => void;
}

const MARKER_CLIP =
  'polygon(0 6%, 40% 0, 100% 8%, 97% 50%, 100% 94%, 60% 100%, 2% 96%, 0 50%)';

export function SidebarNav({ rail, onNavigate }: SidebarNavProps) {
  const { pathname } = useLocation();
  // The home page belongs to "Events" in the mockups (it's the events overview).
  const isActive = (to: string) =>
    pathname === to || pathname.startsWith(`${to}/`) || (to === '/events' && pathname === '/');

  return (
    <nav aria-label="Main">
      <ul className={cn('flex flex-col', rail ? 'items-center gap-2' : 'gap-1.5')}>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = isActive(to);
          return (
            <li key={to} className={cn(!rail && 'w-full')}>
              <NavLink
                to={to}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                title={rail ? label : undefined}
                className={cn(
                  'group relative flex items-center text-[0.95rem] font-medium text-ink transition-colors',
                  rail ? 'size-12 justify-center' : 'gap-3.5 py-2.5 pr-4 pl-4',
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
                  className={cn(
                    'relative',
                    rail && 'sr-only',
                    active && 'font-semibold text-on-accent dark:text-ink',
                  )}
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
