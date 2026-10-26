import { useMemo, useState } from 'react';
import type { DistrictStat } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { ebirdRegionUrl } from '@/lib/externalLinks';
import { Select } from '@/components/ui/Select';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { rankDistricts, type DistrictMetric as Metric } from '@/lib/districtRanking';

const METRICS: { key: Metric; label: string }[] = [
  { key: 'checklists', label: 'Checklists' },
  { key: 'species', label: 'Species' },
  { key: 'eBirders', label: 'eBirders' },
];
const TOP = 10;

/** District leaderboard by checklists, species or eBirders, filterable by state. */
export function DistrictRankings({ districts }: { districts: DistrictStat[] }) {
  const [metric, setMetric] = useState<Metric>('checklists');
  const [state, setState] = useState('all');
  const [showAll, setShowAll] = useState(false);

  const states = useMemo(
    () => [...new Set(districts.filter((d) => (d.checklists ?? 0) > 0).map((d) => d.state))].sort(),
    [districts],
  );
  const multiState = states.length > 1;
  const pool = state === 'all' ? districts : districts.filter((d) => d.state === state);
  const ranked = useMemo(() => rankDistricts(pool, metric), [pool, metric]);
  const shown = showAll ? ranked : ranked.slice(0, TOP);
  const max = ranked[0]?.[metric] ?? 1;
  const unranked = pool.length - ranked.length;
  const label = METRICS.find((m) => m.key === metric)!.label;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div
          role="group"
          aria-label="Rank by"
          className="flex border-2 border-line text-sm font-bold"
        >
          {METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={metric === m.key}
              onClick={() => setMetric(m.key)}
              className={cn(
                'px-3 py-1.5 [&+&]:border-l-2 [&+&]:border-line',
                metric === m.key ? 'bg-ink text-bg' : 'bg-surface',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
        {multiState && (
          <Select
            label="State / province"
            className="w-56"
            value={state}
            options={[
              { value: 'all', label: 'All' },
              ...states.map((s) => ({ value: s, label: s })),
            ]}
            onChange={(v) => {
              setState(v);
              setShowAll(false);
            }}
          />
        )}
      </div>

      {ranked.length === 0 ? (
        <p className="text-sm text-muted">No district has a {label.toLowerCase()} figure.</p>
      ) : (
        <ol
          className="divide-y divide-hairline border-y-2 border-line"
          aria-label={`Districts ranked by ${label.toLowerCase()}`}
        >
          {shown.map((d) => (
            <li
              key={`${d.state}|${d.name}`}
              className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 sm:grid-cols-[2.5rem_minmax(0,14rem)_1fr_auto]"
            >
              <span
                className={cn(
                  'grid size-8 place-items-center font-display text-sm tabular',
                  d.rank <= 3 ? 'bg-mustard text-on-accent' : 'text-muted',
                )}
              >
                {d.rank}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold" title={d.name}>
                  {d.name}
                </span>
                {multiState && (
                  <span className="block truncate text-xs text-muted">
                    {d.state}
                    {d.country && d.country !== 'India' ? `, ${d.country}` : ''}
                  </span>
                )}
              </span>
              <span aria-hidden className="col-span-3 h-2.5 bg-hairline sm:col-span-1">
                <span
                  className="block h-full bg-[var(--chart-1)]"
                  style={{ width: `${((d[metric] ?? 0) / max) * 100}%` }}
                />
              </span>
              <span className="col-start-3 row-start-1 flex items-center gap-3 text-right sm:col-start-4">
                <span className="min-w-16 font-display text-lg tabular">
                  {formatNumber(d[metric])}
                </span>
                <span className="w-14 text-left">
                  {d.ebirdRegion && (
                    <ExternalLink href={ebirdRegionUrl(d.ebirdRegion)} className="text-xs">
                      eBird
                    </ExternalLink>
                  )}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <p>
          {formatNumber(ranked.length)} {ranked.length === 1 ? 'district' : 'districts'} ranked
          {unranked > 0 && (
            <>
              {' '}
              · {formatNumber(unranked)} listed with no {label.toLowerCase()}
            </>
          )}
          . Equal figures share a rank.
        </p>
        {ranked.length > TOP && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-sm font-semibold text-ink underline underline-offset-4"
            aria-expanded={showAll}
          >
            {showAll ? `Show top ${TOP}` : `Show all ${formatNumber(ranked.length)}`}
          </button>
        )}
      </div>
    </div>
  );
}
