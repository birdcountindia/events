import { Link } from 'react-router-dom';
import { usePartners } from '@/hooks/queries';
import { PartnerLogo } from '@/components/events/PartnerLogo';
import { Skeleton } from '@/components/ui/Skeleton';
import { FlyingBirds } from '@/components/collage/doodles';
import { NAV_ITEMS } from './navItems';
import { LogoMark } from './Logo';

function PartnerStrip() {
  const { data, isPending, isError } = usePartners();
  if (isError) return null;
  return (
    <ul
      aria-label="Partners"
      className="grid grid-cols-2 gap-x-4 gap-y-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6"
    >
      {isPending
        ? Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <Skeleton className="h-10 w-36" />
            </li>
          ))
        : data.slice(0, 10).map((p) => (
            <li key={p.id} className="flex items-center gap-2.5">
              <PartnerLogo partner={p} size="sm" />
              <span className="max-w-36 text-xs leading-tight font-medium">{p.name}</span>
            </li>
          ))}
    </ul>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-line px-4 pt-10 pb-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8">
        <div>
          <h2 className="mb-4 text-xs font-bold tracking-[0.14em] text-muted uppercase">
            Partners &amp; collaborators
          </h2>
          <PartnerStrip />
        </div>
        <div className="flex flex-col justify-between gap-6 border-t border-hairline pt-6 md:flex-row">
          <div className="flex items-start gap-3">
            <LogoMark className="h-8 w-9 shrink-0" />
            <div className="max-w-md text-sm text-muted">
              <p className="font-semibold text-ink">Bird Count India</p>
              <p>
                A collaborative partnership of organisations and groups working to increase our
                collective knowledge of the distribution and population of Indian birds.
              </p>
            </div>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-sm">
              {NAV_ITEMS.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:underline">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex flex-col gap-2 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Checklist data via eBird. Map boundaries © DataMeet contributors (CC BY 4.0). Photos are
            placeholders until credited images are added.
          </p>
          <FlyingBirds className="hidden h-5 w-10 shrink-0 text-ink sm:block" />
        </div>
      </div>
    </footer>
  );
}
