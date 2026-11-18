import { useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { RegionStat } from '@/api/types';
import { cn } from '@/lib/cn';
import { MapDisclaimer } from '@/components/ui/Disclaimers';
import { buildBuckets, type Bucket } from '@/lib/buckets';
import { formatNumber } from '@/lib/format';
import { Skeleton, LoadingRegion } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { MapIcon } from '@/components/icons';
import { ChoroplethMap } from './ChoroplethMap';
import type { MapMetric } from './mapScale';
import { MapLegend } from './MapLegend';
import { geoCredit, hasGeoLayer, loadGeoLayer } from './geoData';

export interface RegionMapProps {
  /** "states" for India, or a state code ("IN-KL") for its districts. */
  layerKey: string;
  regions: RegionStat[];
  metric?: MapMetric;
  buckets?: Bucket[];
  label: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Called with the region under the pointer or keyboard focus (null when none). */
  onHover?: (id: string | null, name?: string) => void;
  /** Legend placement. */
  legend?: 'side' | 'below' | 'none';
  /** Rendered next to the legend (e.g. a north arrow or hand note). */
  aside?: ReactNode;
  className?: string;
  mapClassName?: string;
}

function RegionTable({ regions, metric }: { regions: RegionStat[]; metric: MapMetric }) {
  const sorted = [...regions].sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1));
  return (
    <div className="max-h-96 overflow-auto border-2 border-line">
      <table className="w-full text-sm tabular">
        <caption className="sr-only">Figures by region</caption>
        <thead className="sticky top-0 bg-surface-2 text-left text-xs uppercase max-sm:text-[0.65rem]">
          <tr>
            <th scope="col" className="px-2 py-2 sm:px-3">
              Region
            </th>
            <th scope="col" className="px-2 py-2 text-right sm:px-3">
              Checklists
            </th>
            <th scope="col" className="px-2 py-2 text-right sm:px-3">
              Species
            </th>
            <th scope="col" className="px-2 py-2 text-right sm:px-3">
              eBirders
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.id} className="border-t border-hairline">
              <th
                scope="row"
                className="px-2 py-1.5 text-left font-medium [overflow-wrap:anywhere] sm:px-3"
              >
                {r.name}
              </th>
              <td className="px-2 py-1.5 text-right sm:px-3">{formatNumber(r.checklists, '–')}</td>
              <td className="px-2 py-1.5 text-right sm:px-3">{formatNumber(r.species, '–')}</td>
              <td className="px-2 py-1.5 text-right sm:px-3">{formatNumber(r.eBirders, '–')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Shown for states whose district boundary file hasn't been added (see
 * geoData.ts to add one). The figures are still listed in the table below.
 */
function MissingGeo() {
  return (
    <div className="grid min-h-40 place-items-center border-2 border-dashed border-hairline p-6 text-center">
      <div className="max-w-sm">
        <MapIcon className="mx-auto mb-2 size-8 text-muted" />
        <p className="font-semibold">District map not available yet</p>
        <p className="mt-1 text-sm text-muted">The district figures are listed below.</p>
      </div>
    </div>
  );
}

/** Loads boundaries, renders the choropleth with legend, and offers a table view. */
export function RegionMap({
  layerKey,
  regions,
  metric = 'checklists',
  buckets,
  label,
  selectedId,
  onSelect,
  onHover,
  legend = 'side',
  aside,
  className,
  mapClassName,
}: RegionMapProps) {
  const [view, setView] = useState<'map' | 'table'>('map');
  const available = hasGeoLayer(layerKey);
  const credit = geoCredit(layerKey);
  const geo = useQuery({
    queryKey: ['geo', layerKey],
    queryFn: () => loadGeoLayer(layerKey),
    enabled: available,
    staleTime: Infinity,
  });
  const classes = useMemo(
    () => buckets ?? buildBuckets(regions.map((r) => r[metric])),
    [buckets, regions, metric],
  );
  const showTable = view === 'table' || !available;

  return (
    <div className={className}>
      {available && regions.length > 0 && (
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => setView((v) => (v === 'map' ? 'table' : 'map'))}
            className="text-xs font-semibold underline underline-offset-4"
            aria-pressed={view === 'table'}
          >
            {view === 'map' ? 'View as table' : 'View as map'}
          </button>
        </div>
      )}
      {!available && <MissingGeo />}
      {showTable ? (
        regions.length > 0 && (
          <div className={cn(!available && 'mt-4')}>
            <RegionTable regions={regions} metric={metric} />
          </div>
        )
      ) : (
        <div
          className={cn(
            'flex gap-4',
            legend === 'side' ? 'flex-col sm:flex-row sm:items-start' : 'flex-col',
          )}
        >
          <div className={cn('min-w-0 flex-1', mapClassName)}>
            {geo.isPending && (
              <LoadingRegion label="Loading map">
                <Skeleton className="aspect-[9/10] w-full" />
              </LoadingRegion>
            )}
            {geo.isError && (
              <ErrorState
                compact
                title="Map unavailable"
                message="The boundary file failed to load."
                onRetry={() => geo.refetch()}
              />
            )}
            {geo.data && (
              <ChoroplethMap
                layer={geo.data}
                regions={regions}
                metric={metric}
                buckets={classes}
                label={label}
                selectedId={selectedId}
                onSelect={onSelect}
                onHover={onHover}
              />
            )}
          </div>
          {legend !== 'none' && (
            <div
              className={cn(
                'flex shrink-0 gap-6',
                legend === 'side' ? 'sm:flex-col' : 'flex-row items-end justify-between',
              )}
            >
              {classes.length > 0 && (
                <MapLegend
                  buckets={classes}
                  title={
                    metric === 'checklists'
                      ? 'Checklists'
                      : metric === 'species'
                        ? 'Species'
                        : 'eBirders'
                  }
                />
              )}
              {aside}
            </div>
          )}
        </div>
      )}
      {/* The boundary file's source. */}
      {credit && !showTable && (
        <p className="mt-2 text-[0.7rem] text-muted" data-map-credit>
          {credit.href && (
            <>
              <a className="underline" href={credit.href}>
                {credit.linkText}
              </a>{' '}
            </>
          )}
          {credit.text}
        </p>
      )}
      {available && !showTable && <MapDisclaimer className="mt-1" />}
    </div>
  );
}
