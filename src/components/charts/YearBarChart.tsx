import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompact, formatNumber } from '@/lib/format';
import { ChartTooltipCard } from './ChartTooltip';

export interface YearValue {
  year: number;
  value: number | null;
  /** The current, unfinished year: drawn with a hatched texture. */
  partial?: boolean;
}

interface YearBarChartProps {
  data: YearValue[];
  valueLabel: string;
  height?: number;
  /** Accessible summary; a visually hidden table carries the full data. */
  title: string;
}

/** One series → one colour. The partial year is textured, not recoloured. */
export function YearBarChart({ data, valueLabel, height = 200, title }: YearBarChartProps) {
  const rows = data.map((d) => ({ ...d, label: d.partial ? `${d.year}*` : String(d.year) }));
  return (
    <figure className="m-0">
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            margin={{ top: 8, right: 4, bottom: 0, left: -12 }}
            barCategoryGap="22%"
          >
            <defs>
              <pattern
                id="bar-partial"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="6" height="6" fill="var(--chart-1)" opacity="0.35" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="var(--chart-1)" strokeWidth="3" />
              </pattern>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: 'var(--line)' }}
              tick={{ fill: 'var(--ink)', fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(v: number) => formatCompact(v)}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 11 }}
              width={44}
            />
            <Tooltip
              cursor={{ fill: 'var(--hairline)' }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (YearValue & { label: string }) | undefined;
                if (!active || !row) return null;
                return (
                  <ChartTooltipCard
                    title={String(row.year)}
                    rows={[{ label: valueLabel, value: row.value }]}
                    note={row.partial ? 'Year in progress' : undefined}
                  />
                );
              }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} isAnimationActive={false} maxBarSize={56}>
              {rows.map((r) => (
                <Cell key={r.year} fill={r.partial ? 'url(#bar-partial)' : 'var(--chart-1)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">{valueLabel}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.year}>
                <th scope="row">{d.partial ? `${d.year} (so far)` : d.year}</th>
                <td>{formatNumber(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
