import { lazy, Suspense } from 'react';
import type { BCIEvent, EventResults } from '@/api/types';
import { formatNumber } from '@/lib/format';
import { useSelectedRegion } from '@/hooks/useSelectedRegion';
import { cn } from '@/lib/cn';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatBlock, StatRow } from '@/components/ui/StatBlock';

const RegionMap = lazy(() =>
  import('@/components/maps/RegionMap').then((m) => ({ default: m.RegionMap })),
);

const LEVEL_NOUN = { state: 'states & UTs', district: 'districts', country: 'countries' } as const;

/** Geographic coverage: how many regions reported, plus the map (or country bars). */
export function GeoCoverage({ event, results }: { event: BCIEvent; results: EventResults }) {
  const { selectedId, select } = useSelectedRegion(results.regions);
  const reporting = results.regions.filter((r) => r.checklists);
  const noun = LEVEL_NOUN[results.regionLevel];
  const max = Math.max(...results.regions.map((r) => r.checklists ?? 0), 1);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="space-y-5">
        <StatRow>
          <StatBlock label={`${noun} reporting`} value={reporting.length} size="lg" />
          <StatBlock label={`of ${noun} listed`} value={results.regions.length} size="lg" />
        </StatRow>
        <ol className="space-y-2 text-sm">
          {[...reporting]
            .sort((a, b) => (b.checklists ?? 0) - (a.checklists ?? 0))
            .slice(0, results.regionLevel === 'country' ? 3 : 8)
            .map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => select(r.id)}
                  aria-pressed={r.id === selectedId}
                  className={cn(
                    'grid w-full grid-cols-[8rem_1fr_auto] items-center gap-3 px-1 py-0.5 text-left',
                    r.id === selectedId && 'bg-surface-2 font-semibold',
                  )}
                >
                  <span className="truncate">{r.name}</span>
                  {/* Simple ranked bar: one series, one colour */}
                  <span aria-hidden className="h-2.5 bg-hairline">
                    <span
                      className="block h-full bg-[var(--chart-1)]"
                      style={{ width: `${((r.checklists ?? 0) / max) * 100}%` }}
                    />
                  </span>
                  <span className="tabular">{formatNumber(r.checklists)}</span>
                </button>
              </li>
            ))}
        </ol>
        <p className="text-xs text-muted">
          Top {noun} by checklists. Select one to highlight it on the map.
        </p>
      </div>
      {results.regionLevel !== 'country' && (
        <Suspense fallback={<Skeleton className="aspect-[9/10] w-full" />}>
          <RegionMap
            layerKey={results.regionLevel === 'state' ? 'states' : (event.scope.stateCode ?? '')}
            regions={results.regions}
            label={`Map of checklists by ${results.regionLevel}`}
            selectedId={selectedId}
            onSelect={select}
            mapClassName={results.regionLevel === 'district' ? 'max-w-[19rem]' : undefined}
          />
        </Suspense>
      )}
    </div>
  );
}
