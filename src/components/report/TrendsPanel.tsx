import { lazy, Suspense, useState } from 'react';
import type { YearPoint } from '@/api/types';
import { Tabs } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { YearComparison } from './YearComparison';

const TrendLineChart = lazy(() =>
  import('@/components/charts/TrendLineChart').then((m) => ({ default: m.TrendLineChart })),
);

type Metric = 'checklists' | 'eBirders' | 'species' | 'districts';

const METRICS: { key: Metric; label: string }[] = [
  { key: 'checklists', label: 'Checklists' },
  { key: 'eBirders', label: 'eBirders' },
  { key: 'species', label: 'Species' },
  { key: 'districts', label: 'Districts' },
];

/**
 * Historical trends, one metric at a time (no dual axes), plus a
 * year-on-year table for the current edition.
 */
export function TrendsPanel({ history, year }: { history: YearPoint[]; year: number }) {
  const sorted = [...history].sort((a, b) => a.year - b.year);
  const available = METRICS.filter((m) => sorted.filter((p) => p[m.key] != null).length >= 2);
  const [metric, setMetric] = useState<Metric>(available[0]?.key ?? 'checklists');
  const current = sorted.find((p) => p.year === year);
  const previous = sorted.find((p) => p.year === year - 1);

  if (available.length === 0) {
    return (
      <EmptyState compact title="This is where the story begins">
        {sorted.length <= 1
          ? 'This is the first edition we have records for, so there is nothing to compare yet.'
          : 'Earlier editions don’t have enough recorded figures to draw a trend.'}
      </EmptyState>
    );
  }

  const label = METRICS.find((m) => m.key === metric)?.label ?? metric;
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-8 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Tabs
          label="Trend metric"
          className="min-w-0"
          items={available.map((m) => ({ key: m.key, label: m.label }))}
          value={
            available.some((m) => m.key === metric) ? metric : (available[0]?.key ?? 'checklists')
          }
          onChange={setMetric}
        >
          {(active) => (
            <Suspense fallback={<Skeleton className="h-[240px] w-full" />}>
              <TrendLineChart
                data={sorted.map((p) => ({
                  year: p.year,
                  value: (p[active] as number | null | undefined) ?? null,
                }))}
                valueLabel={label}
                title={`${label} per year`}
                highlightYear={year}
              />
              <p className="mt-2 text-xs text-muted">
                {sorted[0]?.year}–{sorted[sorted.length - 1]?.year}. Gaps mean no figure was
                recorded that year. Highlighted point: this edition.
              </p>
            </Suspense>
          )}
        </Tabs>
        <div>
          <h3 className="mb-3 font-display text-lg">Year-wise comparison</h3>
          {current && previous ? (
            <YearComparison current={current} previous={previous} />
          ) : (
            <p className="text-sm text-muted">
              {current
                ? 'No figures from last year to compare with.'
                : 'This edition’s figures aren’t in yet.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
