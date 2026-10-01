import type { StatItem, YearPoint } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatPercentChange, percentChange } from '@/lib/format';
import { ArrowDown, ArrowUp } from '@/components/icons';
import { StatBlock } from '@/components/ui/StatBlock';

const COMPARABLE: Partial<Record<StatItem['key'], keyof YearPoint>> = {
  eBirders: 'eBirders',
  checklists: 'checklists',
  species: 'species',
  districts: 'districts',
};

function Change({ value }: { value: number | null }) {
  if (value === null) return null;
  const up = value > 0;
  const flat = Math.abs(value) < 0.05;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-semibold',
        flat ? 'text-muted' : up ? 'text-forest-text' : 'text-coral-text',
      )}
    >
      {!flat && (up ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />)}
      {formatPercentChange(value)}
      <span className="font-normal text-muted">vs last year</span>
    </span>
  );
}

/** Large editorial KPIs with year-on-year change where a comparable figure exists. */
export function KpiGrid({ kpis, previous }: { kpis: StatItem[]; previous?: YearPoint | null }) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-px border-2 border-line bg-line',
        kpis.length === 3 ? 'sm:grid-cols-3' : kpis.length >= 4 ? 'md:grid-cols-4' : '',
        // Odd counts on two columns: let the last tile span the row.
        '[&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1',
      )}
    >
      {kpis.map((k) => {
        const field = COMPARABLE[k.key];
        const prev = field && previous ? (previous[field] as number | null | undefined) : null;
        return (
          <div key={k.key} className="flex flex-col gap-2 bg-surface p-4 sm:p-5">
            <StatBlock label={k.label} value={k.value} pending={k.pending} size="xl" countUp />
            <Change value={percentChange(k.value, prev)} />
          </div>
        );
      })}
    </dl>
  );
}
