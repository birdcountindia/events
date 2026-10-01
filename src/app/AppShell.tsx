import { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar, MobileDrawer } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { Footer } from '@/components/layout/Footer';
import { PageSkeleton } from '@/components/ui/PageSkeleton';

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { pathname, hash } = useLocation();

  // New page: start at the top, or at #section once it has rendered (sections
  // appear after their data loads, so poll briefly).
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    let tries = 0;
    const id = window.setInterval(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target || ++tries > 30) {
        window.clearInterval(id);
        target?.scrollIntoView({ block: 'start' });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only-focusable fixed top-2 left-2 z-[60] border-2 border-line bg-mustard px-4 py-2 font-bold text-on-accent"
      >
        Skip to content
      </a>
      <Sidebar />
      <MobileDrawer open={menuOpen} onClose={closeMenu} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 px-4 pt-6 sm:px-6 lg:px-8 focus:outline-none"
        >
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
    </div>
  );
}
