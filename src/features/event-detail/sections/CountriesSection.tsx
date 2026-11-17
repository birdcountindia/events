import { Link } from 'react-router-dom';
import type { BCIEvent } from '@/api/types';
import { COUNTRIES } from '@/api/reference/states';
import { formatNumber } from '@/lib/format';
import { ArrowRight, BirdIcon, ChartIcon, GlobeIcon } from '@/components/icons';
import { Skeleton } from '@/components/ui/Skeleton';
import { Section, WithResults, type ResultsQuery } from './Section';
import { GeneratedMaps } from './CommonSections';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { ebirdRegionUrl } from '@/lib/externalLinks';

/** Multi-country events: one card per country, then Results/Trends and Species links (wireframe 2). */
export function CountriesSection({ event, query }: { event: BCIEvent; query: ResultsQuery }) {
  const countries = event.scope.countries ?? [];
  return (
    <Section
      id="countries"
      title="Participating countries"
      description="One count, coordinated across borders."
    >
      <WithResults
        query={query}
        skeleton={
          <div className="grid gap-4 sm:grid-cols-3">
            {countries.map((c) => (
              <Skeleton key={c} className="h-40" />
            ))}
          </div>
        }
      >
        {(results) => (
          <ul className="grid gap-4 sm:grid-cols-3">
            {countries.map((code) => {
              const r = results.regions.find((x) => x.id === code);
              return (
                <li key={code}>
                  <Link
                    to={`/events/${event.slug}/results?region=${code}`}
                    className="group flex h-full flex-col border-2 border-line bg-surface p-5 shadow-brut-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-brut"
                  >
                    <span className="flex items-center gap-2 font-display text-3xl">
                      <GlobeIcon className="size-6" /> {COUNTRIES[code] ?? code}
                    </span>
                    <span className="mt-3 grid grid-cols-3 gap-2 text-xs text-muted">
                      <span>
                        <span className="block font-display text-xl text-ink tabular">
                          {formatNumber(r?.checklists)}
                        </span>
                        Checklists
                      </span>
                      <span>
                        <span className="block font-display text-xl text-ink tabular">
                          {formatNumber(r?.species)}
                        </span>
                        Species
                      </span>
                      <span>
                        <span className="block font-display text-xl text-ink tabular">
                          {formatNumber(r?.eBirders)}
                        </span>
                        eBirders
                      </span>
                    </span>
                    {r?.statesCovered != null && (
                      <span className="mt-3 text-xs text-muted">
                        {formatNumber(r.statesCovered)}
                        {r.statesTotal != null && <> of {formatNumber(r.statesTotal)}</>}{' '}
                        states/provinces with checklists
                      </span>
                    )}
                    <span className="mt-auto flex items-center justify-end gap-1.5 pt-4 text-sm font-bold">
                      View{' '}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </WithResults>
      <WithResults query={query} skeleton={null}>
        {(results) =>
          results.regions.some((r) => r.ebirdRegion) && (
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <span className="text-muted">On eBird:</span>
              {results.regions
                .filter((r) => r.ebirdRegion)
                .map((r) => (
                  <ExternalLink key={r.id} href={ebirdRegionUrl(r.ebirdRegion!)}>
                    {r.name}
                  </ExternalLink>
                ))}
            </p>
          )
        }
      </WithResults>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          to={`/events/${event.slug}/results#trends`}
          className="flex items-center justify-between gap-3 border-2 border-line bg-mustard p-4 font-display text-xl text-on-accent shadow-brut-sm hover:shadow-brut"
        >
          <span className="flex items-center gap-2">
            <ChartIcon className="size-6" /> eBirding over the years
          </span>
          <ArrowRight className="size-5" />
        </Link>
        <Link
          to={`/events/${event.slug}/results#species-highlights`}
          className="flex items-center justify-between gap-3 border-2 border-line bg-surface p-4 font-display text-xl shadow-brut-sm hover:shadow-brut"
        >
          <span className="flex items-center gap-2">
            <BirdIcon className="size-6" />
            Species
          </span>
          <ArrowRight className="size-5" />
        </Link>
      </div>
      <GeneratedMaps query={query} />
    </Section>
  );
}
