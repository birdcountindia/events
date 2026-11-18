import { lazy, Suspense, useId, useMemo, useState, type FormEvent } from 'react';
import type { SpeciesTrend, YearPoint } from '@/api/types';
import { useSpeciesTrend } from '@/hooks/queries';
import { Skeleton } from '@/components/ui/Skeleton';
import { defaultSpecies } from '@/lib/speciesTrend';
import type { Series, YearRow } from '@/components/charts/MultiLineChart';

const MultiLineChart = lazy(() =>
  import('@/components/charts/MultiLineChart').then((m) => ({ default: m.MultiLineChart })),
);

const MAX_SPECIES = 5;
const COLOURS = [
  'var(--chart-1)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-2)',
  'var(--ink)',
];

const percent = (v: number | null | undefined) =>
  v == null ? 'Not listed' : `${v.toLocaleString('en-IN', { maximumFractionDigits: 1 })}%`;

interface ChartSpec {
  id: string;
  title: string;
  series: (Series & { pick: (p: YearPoint) => number | null | undefined })[];
  fromZero?: boolean;
}

/** The pipeline's year-by-year plots, redrawn from its figures. */
const CHARTS: ChartSpec[] = [
  {
    id: 'effort',
    title: 'Effort over the years',
    series: [
      {
        key: 'unique',
        label: 'Unique checklists',
        colour: 'var(--chart-1)',
        pick: (p) => p.uniqueChecklists,
      },
      {
        key: 'total',
        label: 'Total checklists',
        colour: 'var(--chart-3)',
        pick: (p) => p.checklists,
      },
      { key: 'hours', label: 'Person-hours', colour: 'var(--chart-4)', pick: (p) => p.personHours },
    ],
  },
  {
    id: 'participation',
    title: 'Participation over the years',
    series: [
      { key: 'eBirders', label: 'eBirders', colour: 'var(--chart-1)', pick: (p) => p.eBirders },
    ],
  },
  {
    id: 'species',
    title: 'Species over the years',
    series: [
      { key: 'species', label: 'Species', colour: 'var(--chart-1)', pick: (p) => p.species },
    ],
    fromZero: false,
  },
  {
    id: 'spread',
    title: 'Geographic spread over the years',
    series: [
      { key: 'districts', label: 'Districts', colour: 'var(--chart-1)', pick: (p) => p.districts },
    ],
    fromZero: false,
  },
];

function Card({
  title,
  children,
  wide,
}: {
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <li className={wide ? 'lg:col-span-2' : undefined}>
      <section
        aria-label={title}
        className="h-full border-2 border-line bg-surface p-4 shadow-brut-sm"
        data-analysis-chart
      >
        <h4 className="mb-3 text-sm font-bold">{title}</h4>
        <Suspense fallback={<Skeleton className="h-[260px] w-full" />}>{children}</Suspense>
      </section>
    </li>
  );
}


function CommonSpeciesChart({ trend, year }: { trend: SpeciesTrend; year: number }) {
  const [picked, setPicked] = useState<string[]>(() => defaultSpecies(trend));
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const listId = useId();
  const byName = useMemo(
    () => new Map(trend.species.map((s) => [s.name.toLowerCase(), s])),
    [trend.species],
  );

  const add = (name: string) => {
    const match = byName.get(name.trim().toLowerCase());
    if (!match) return setMessage(`“${name}” isn’t in this count’s species list.`);
    if (picked.includes(match.name)) return setMessage(`${match.name} is already shown.`);
    if (picked.length >= MAX_SPECIES)
      return setMessage(`Up to ${MAX_SPECIES} species at a time: remove one first.`);
    setPicked((p) => [...p, match.name]);
    setDraft('');
    setMessage(null);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.trim()) add(draft);
  };

  const series: Series[] = picked.map((name, i) => ({
    key: `s${i}`,
    label: name,
    colour: COLOURS[i % COLOURS.length]!,
  }));
  const rows: YearRow[] = trend.years.map((y, yi) => {
    const row: YearRow = { year: y };
    picked.forEach((name, i) => {
      row[`s${i}`] = byName.get(name.toLowerCase())?.freq[yi] ?? null;
    });
    return row;
  });

  return (
    <div>
      <p className="mb-3 text-xs text-muted">
        Reporting frequency: the share of checklists that reported each species. Starts with the
        three species the analysis plots; add any other species from this count.
      </p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {picked.map((name, i) => (
          <span
            key={name}
            className="inline-flex items-center gap-1.5 border-2 border-line bg-surface-2 py-0.5 pr-1 pl-2 text-xs font-semibold"
          >
            <span
              aria-hidden
              className="size-2.5"
              style={{ background: COLOURS[i % COLOURS.length] }}
            />
            {name}
            <button
              type="button"
              onClick={() => setPicked((p) => p.filter((n) => n !== name))}
              disabled={picked.length === 1}
              aria-label={`Remove ${name}`}
              className="px-1 text-muted hover:text-ink disabled:opacity-40"
            >
              ×
            </button>
          </span>
        ))}
        <form onSubmit={onSubmit} className="flex items-center gap-1.5">
          <label htmlFor={`${listId}-input`} className="sr-only">
            Add a species
          </label>
          <input
            id={`${listId}-input`}
            list={listId}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setMessage(null);
            }}
            placeholder="Add a species…"
            className="w-44 border-2 border-line bg-surface px-2 py-1 text-xs"
            autoComplete="off"
          />
          <datalist id={listId}>
            {trend.species.map((s) => (
              <option key={s.name} value={s.name} />
            ))}
          </datalist>
          <button
            type="submit"
            className="border-2 border-line bg-mustard px-2 py-1 text-xs font-semibold text-on-accent"
          >
            Add
          </button>
        </form>
      </div>
      {message && (
        <p role="status" className="mb-2 text-xs text-coral-text">
          {message}
        </p>
      )}
      <MultiLineChart
        rows={rows}
        series={series}
        title="Reporting frequency per year (%)"
        tickFormat={(v) => `${v}%`}
        valueFormat={percent}
        highlightYear={year}
        height={280}
      />
    </div>
  );
}

/**
 * Interactive versions of the analysis pipeline's plots (common species,
 * effort, participation, species and geographic spread over the years), drawn
 * from the same yearly figures. Shown for editions with the pipeline's
 * year-by-year analysis.
 */
export function AnalysisCharts({
  slug,
  history,
  year,
  hasSpeciesTrend,
}: {
  slug: string;
  history: YearPoint[];
  year: number;
  hasSpeciesTrend?: boolean;
}) {
  const trend = useSpeciesTrend(slug, Boolean(hasSpeciesTrend));
  const sorted = useMemo(() => [...history].sort((a, b) => a.year - b.year), [history]);
  const charts = CHARTS.map((c) => {
    const series = c.series.filter((s) => sorted.filter((p) => s.pick(p) != null).length >= 2);
    const rows: YearRow[] = sorted.map((p) => {
      const row: YearRow = { year: p.year };
      for (const s of series) row[s.key] = s.pick(p) ?? null;
      return row;
    });
    return { ...c, series, rows };
  }).filter((c) => c.series.length > 0);

  // Only editions with the pipeline's year-by-year analysis (others show the
  // trends panel alone, which already covers their few figures).
  if (!hasSpeciesTrend) return null;

  return (
    <div className="space-y-4">
      <h3 className="font-display text-xl">Plots from the analysis</h3>
      <ul className="grid gap-4 lg:grid-cols-2">
        <Card title="Common species over the years" wide>
          {trend.data ? (
            <CommonSpeciesChart trend={trend.data} year={year} />
          ) : trend.isError || trend.data === null ? (
            <p className="text-sm text-muted">The species figures couldn’t be loaded.</p>
          ) : (
            <Skeleton className="h-[280px] w-full" />
          )}
        </Card>
        {charts.map((c) => (
          <Card key={c.id} title={c.title}>
            <MultiLineChart
              rows={c.rows}
              series={c.series}
              title={c.title}
              highlightYear={year}
              fromZero={c.fromZero ?? true}
            />
          </Card>
        ))}
      </ul>
      <p className="text-xs text-muted">
        From the Bird Count India analysis pipeline’s yearly figures. Hover over or tap a chart for
        each year’s values; select a legend item to hide or show its line. Larger dot: this edition.
      </p>
    </div>
  );
}
