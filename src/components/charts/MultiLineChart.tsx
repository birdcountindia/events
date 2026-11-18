import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '@/lib/cn';
import { formatCompact, formatNumber } from '@/lib/format';
import { ChartTooltipCard } from './ChartTooltip';

export interface Series {
  key: string;
  label: string;
  colour: string;
}

export type YearRow = { year: number } & Record<string, number | null>;

interface MultiLineChartProps {
  rows: YearRow[];
  series: Series[];
  /** Caption of the screen-reader table. */
  title: string;
  height?: number;
  /** Axis tick format (default: compact numbers, 40K). */
  tickFormat?: (v: number) => string;
  /** Tooltip and table format (default: whole numbers). */
  valueFormat?: (v: number | null | undefined) => string;
  /** Year to emphasise (this edition). */
  highlightYear?: number;
  /** Start the value axis at zero (default true). */
  fromZero?: boolean;
}

/**
 * Year-by-year lines, one per series, with a crosshair tooltip listing every
 * visible series. Each legend item hides or shows its line. Gaps (null) are
 * breaks. A hidden table carries the same figures for screen readers.
 */
export function MultiLineChart({
  rows,
  series,
  title,
  height = 260,
  tickFormat = (v) => formatCompact(v),
  valueFormat = formatNumber,
  highlightYear,
  fromZero = true,
}: MultiLineChartProps) {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const visible = series.filter((s) => !hidden.has(s.key));
  const toggle = (key: string) =>
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(key)) next.delete(key);
      // Keep at least one line on screen.
      else if (series.length - next.size > 1) next.add(key);
      return next;
    });

  return (
    <figure className="m-0">
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 12, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={{ stroke: 'var(--line)' }}
              tick={{ fill: 'var(--ink)', fontSize: 11 }}
              interval="preserveStartEnd"
              minTickGap={14}
            />
            <YAxis
              tickFormatter={tickFormat}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 11 }}
              width={48}
              domain={fromZero ? [0, 'auto'] : ['auto', 'auto']}
            />
            <Tooltip
              cursor={{ stroke: 'var(--muted)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as YearRow | undefined;
                if (!active || !row) return null;
                return (
                  <ChartTooltipCard
                    title={String(row.year)}
                    rows={visible.map((s) => ({
                      label: s.label,
                      value: row[s.key],
                      swatch: s.colour,
                      format: valueFormat,
                    }))}
                  />
                );
              }}
            />
            {visible.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.colour}
                strokeWidth={2}
                connectNulls={false}
                isAnimationActive={false}
                dot={(props: { cx?: number; cy?: number; payload?: YearRow; index?: number }) => {
                  const { cx, cy, payload, index } = props;
                  if (cx === undefined || cy === undefined || payload?.[s.key] == null)
                    return <g key={index} />;
                  const hl = payload?.year === highlightYear;
                  return (
                    <circle
                      key={index}
                      cx={cx}
                      cy={cy}
                      r={hl ? 5 : 3}
                      fill={s.colour}
                      stroke={hl ? 'var(--ink)' : 'var(--surface)'}
                      strokeWidth={hl ? 1.5 : 1}
                    />
                  );
                }}
                activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2, fill: s.colour }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {series.length > 1 && (
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5" aria-label="Show or hide lines">
          {series.map((s) => {
            const on = !hidden.has(s.key);
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => toggle(s.key)}
                  aria-pressed={on}
                  className={cn(
                    'inline-flex items-center gap-1.5 text-xs font-medium',
                    on ? 'text-ink' : 'text-muted line-through',
                  )}
                >
                  <span
                    aria-hidden
                    className="inline-block h-0.5 w-4"
                    style={{ background: on ? s.colour : 'var(--muted)' }}
                  />
                  {s.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              {series.map((s) => (
                <th key={s.key} scope="col">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year}>
                <th scope="row">{r.year}</th>
                {series.map((s) => (
                  <td key={s.key}>{valueFormat(r[s.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
