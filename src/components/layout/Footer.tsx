import { Link } from 'react-router-dom';
import { BrandLine } from './BrandLine';
import { FOOTER_NAV } from './navItems';

export function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-line px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <BrandLine size="sm" className="max-w-3xl" />
        <nav aria-label="Footer" className="shrink-0">
          <ul className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm">
            {FOOTER_NAV.map((n, i) => (
              <li key={n.to} className="flex items-center gap-1">
                {i > 0 && (
                  <span aria-hidden className="text-muted">
                    |
                  </span>
                )}
                <Link to={n.to} className="px-1.5 py-1 font-semibold hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
