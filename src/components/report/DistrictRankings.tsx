import { useId, useMemo, useState } from 'react';
import type { DistrictStat } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { ebirdRegionUrl } from '@/lib/externalLinks';
import { Select } from '@/components/ui/Select';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { SearchIcon } from '@/components/icons';
import { rankDistricts, type DistrictMetric as Metric } from '@/lib/districtRanking';

const METRICS: { key: Metric; label: string; noun: string }[] = [
  { key: 'checklists', label: 'Checklists', noun: 'checklists' },
  { key: 'species', label: 'Species', noun: 'species' },
  { key: 'eBirders', label: 'eBirders', noun: 'eBirders' },
];
const TOP = 10;

/** A figure, or a dash for one the outputs don't give (not zero). */
const figure = (v: number | null | undefined) =>
  v == null ? (
    <span className="text-muted" title="Not available">
      –
    </span>
  ) : (
    formatNumber(v)
  );

/**
 * District leaderboard and data table in one: ranked by checklists, species or
 * eBirders, with all three figures on every row, a bar for the ranked figure,
 * a search box, a state filter (multi-state counts) and each district's eBird
 * page. Shows the top ten until asked for all.
 */
export function DistrictRankings({ districts }: { districts: DistrictStat[] }) {
  const [metric, setMetric] = useState<Metric>('checklists');
  const [state, setState] = useState('all');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const searchId = useId();

  const states = useMemo(
    () => [...new Set(districts.filter((d) => (d.checklists ?? 0) > 0).map((d) => d.state))].sort(),
    [districts],
  );
  const multiState = states.length > 1;
  const pool = useMemo(
    () => (state === 'all' ? districts : districts.filter((d) => d.state === state)),
    [districts, state],
  );
  const ranked = useMemo(() => rankDistricts(pool, metric), [pool, metric]);
  const q = query.trim().toLowerCase();
  // A search shows every match, keeping each district's rank.
  const matches = q
    ? ranked.filter((d) => d.name.toLowerCase().includes(q) || d.state.toLowerCase().includes(q))
    : ranked;
  const shown = q || showAll ? matches : matches.slice(0, TOP);
  const max = ranked[0]?.[metric] ?? 1;
  const unranked = pool.length - ranked.length;
  const label = METRICS.find((m) => m.key === metric)!.label;
  const others = METRICS.filter((m) => m.key !== metric);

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
        <div className="flex flex-wrap items-end gap-3">
          <div className="relative">
            <label htmlFor={searchId} className="sr-only">
              Search districts
            </label>
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={multiState ? 'Search districts or states…' : 'Search districts…'}
              className="w-60 rounded-full border-2 border-line bg-surface py-1.5 pr-3 pl-9 text-sm"
            />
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
      </div>

      {ranked.length === 0 ? (
        <p className="text-sm text-muted">No district has a {label.toLowerCase()} figure.</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted" role="status">
          No district matches “{query.trim()}”.
        </p>
      ) : (
        <table className="w-full border-y-2 border-line text-sm tabular" data-district-rankings>
          <caption className="sr-only">
            Districts ranked by {label.toLowerCase()}, with checklists, species and eBirders
          </caption>
          <thead className="text-left text-xs text-muted uppercase max-sm:sr-only">
            <tr className="border-b border-hairline">
              <th scope="col" className="w-10 py-2 font-semibold">
                Rank
              </th>
              <th scope="col" className="py-2 font-semibold">
                District
              </th>
              <th scope="col" className="hidden w-[28%] py-2 sm:table-cell">
                <span className="sr-only">{label} bar</span>
              </th>
              {METRICS.map((m) => (
                <th
                  key={m.key}
                  scope="col"
                  aria-sort={m.key === metric ? 'descending' : undefined}
                  className={cn(
                    'py-2 pl-3 text-right font-semibold',
                    m.key === metric ? 'text-ink' : 'hidden sm:table-cell',
                  )}
                >
                  {m.label}
                </th>
              ))}
              <th scope="col" className="hidden py-2 pl-3 font-semibold sm:table-cell">
                <span className="sr-only">eBird page</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {shown.map((d) => (
              <tr key={`${d.state}|${d.name}`}>
                <td className="py-2 align-top font-display text-muted sm:align-middle">{d.rank}</td>
                <th scope="row" className="py-2 pr-2 text-left font-semibold">
                  <span className="block [overflow-wrap:anywhere]">{d.name}</span>
                  {multiState && (
                    <span className="block text-xs font-normal text-muted">
                      {d.state}
                      {d.country && d.country !== 'India' ? `, ${d.country}` : ''}
                    </span>
                  )}
                  {/* Phones: the other two figures and the bar under the name. */}
                  <span className="mt-0.5 block text-xs font-normal text-muted sm:hidden">
                    {others.map((m, i) => (
                      <span key={m.key}>
                        {i > 0 && ' · '}
                        {figure(d[m.key])} {m.noun}
                      </span>
                    ))}
                  </span>
                  <span aria-hidden className="mt-1.5 block h-2 bg-hairline sm:hidden">
                    <span
                      className="block h-full bg-[var(--chart-1)]"
                      style={{ width: `${((d[metric] ?? 0) / max) * 100}%` }}
                    />
                  </span>
                </th>
                <td aria-hidden className="hidden py-2 sm:table-cell">
                  <span className="block h-2.5 bg-hairline">
                    <span
                      className="block h-full bg-[var(--chart-1)]"
                      style={{ width: `${((d[metric] ?? 0) / max) * 100}%` }}
                    />
                  </span>
                </td>
                {METRICS.map((m) => (
                  <td
                    key={m.key}
                    className={cn(
                      'py-2 pl-3 text-right align-top sm:align-middle',
                      m.key === metric ? 'font-display text-lg' : 'hidden text-muted sm:table-cell',
                    )}
                  >
                    {figure(d[m.key])}
                  </td>
                ))}
                <td className="hidden py-2 pl-3 sm:table-cell">
                  {d.ebirdRegion && (
                    <ExternalLink href={ebirdRegionUrl(d.ebirdRegion)} className="text-xs">
                      eBird
                    </ExternalLink>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <p>
          {q
            ? `${formatNumber(matches.length)} of ${formatNumber(ranked.length)} districts match. `
            : `${formatNumber(ranked.length)} ${ranked.length === 1 ? 'district' : 'districts'} ranked`}
          {!q && unranked > 0 && (
            <>
              {' '}
              · {formatNumber(unranked)} listed with no {label.toLowerCase()}
            </>
          )}
          {!q && '.'} Equal figures share a rank. A dash means the figure isn’t in the outputs.
        </p>
        {!q && ranked.length > TOP && (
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
