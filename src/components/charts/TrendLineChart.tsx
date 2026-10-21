import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompact, formatNumber } from '@/lib/format';
import { ChartTooltipCard } from './ChartTooltip';

export interface TrendPoint {
  year: number;
  value: number | null;
}

interface TrendLineChartProps {
  data: TrendPoint[];
  valueLabel: string;
  title: string;
  height?: number;
  /** Year to emphasise (current edition). */
  highlightYear?: number;
}

/** Single-metric trend with crosshair tooltip. Gaps (null) are shown as breaks. */
export function TrendLineChart({
  data,
  valueLabel,
  title,
  height = 240,
  highlightYear,
}: TrendLineChartProps) {
  return (
    <figure className="m-0">
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 16, bottom: 0, left: -8 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={{ stroke: 'var(--line)' }}
              tick={{ fill: 'var(--ink)', fontSize: 12 }}
              interval="preserveStartEnd"
              minTickGap={16}
            />
            <YAxis
              tickFormatter={(v: number) => formatCompact(v)}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 11 }}
              width={48}
            />
            <Tooltip
              cursor={{ stroke: 'var(--muted)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as TrendPoint | undefined;
                if (!active || !row) return null;
                return (
                  <ChartTooltipCard
                    title={String(row.year)}
                    rows={[{ label: valueLabel, value: row.value }]}
                  />
                );
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="var(--chart-1)"
              strokeWidth={2}
              connectNulls={false}
              isAnimationActive={false}
              dot={(props: { cx?: number; cy?: number; payload?: TrendPoint; index?: number }) => {
                const { cx, cy, payload, index } = props;
                if (cx === undefined || cy === undefined || payload?.value === null)
                  return <g key={index} />;
                const hl = payload?.year === highlightYear;
                return (
                  <circle
                    key={index}
                    cx={cx}
                    cy={cy}
                    r={hl ? 6 : 4}
                    fill={hl ? 'var(--mustard)' : 'var(--chart-1)'}
                    stroke="var(--surface)"
                    strokeWidth={2}
                  />
                );
              }}
              activeDot={{ r: 6, stroke: 'var(--surface)', strokeWidth: 2, fill: 'var(--chart-1)' }}
            />
          </LineChart>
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
                <th scope="row">{d.year}</th>
                <td>{formatNumber(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
