import type { StatItem, YearPoint } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatNumber, formatPercentChange, formatShort, percentChange } from '@/lib/format';
import { ArrowDown, ArrowUp } from '@/components/icons';
import { PRIMARY_KPIS, splitKpis } from '@/lib/kpis';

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

const missing = (k: StatItem) => (k.pending ? 'Pending' : 'Not available');

/**
 * Headline numbers as large tiles in K/M (exact figure underneath), with
 * year-on-year change where a comparable figure exists. By default
 * eBirders, checklists and species, with any other figures as a compact
 * "More numbers" strip below (`showRest={false}` leaves that out, for pages
 * that show it elsewhere with <MoreNumbers>).
 */
export function KpiGrid({
  kpis,
  previous,
  primary = PRIMARY_KPIS,
  showRest = true,
}: {
  kpis: StatItem[];
  previous?: YearPoint | null;
  primary?: StatItem['key'][];
  showRest?: boolean;
}) {
  const { lead, rest } = splitKpis(kpis, primary);
  const change = (k: StatItem) => {
    const field = COMPARABLE[k.key];
    const prev = field && previous ? (previous[field] as number | null | undefined) : null;
    return percentChange(k.value, prev);
  };

  return (
    <div className="space-y-3">
      <dl
        className={cn(
          'grid gap-px border-2 border-line bg-line',
          lead.length === 1
            ? 'grid-cols-1'
            : lead.length === 2
              ? 'grid-cols-2'
              : lead.length === 4
                ? 'grid-cols-2 sm:grid-cols-4'
                : 'grid-cols-3',
        )}
      >
        {lead.map((k) => (
          <div key={k.key} className="flex min-w-0 flex-col gap-1 bg-surface p-3 sm:p-5">
            <dt className="order-2 text-xs sm:text-base">{k.label}</dt>
            <dd className="order-1 m-0">
              <span
                className="block font-display text-3xl tabular !leading-none sm:text-5xl lg:text-6xl"
                title={k.value === null ? undefined : formatNumber(k.value)}
              >
                {k.value === null ? (
                  <span className="text-base font-normal opacity-80">{missing(k)}</span>
                ) : (
                  formatShort(k.value)
                )}
              </span>
              {k.value !== null && k.value >= 1000 && (
                <span className="mt-1.5 block text-xs text-muted tabular">
                  {formatNumber(k.value)}
                </span>
              )}
            </dd>
            <div className="order-3">
              <Change value={change(k)} />
            </div>
          </div>
        ))}
      </dl>

      {showRest && rest.length > 0 && (
        <div className="border-2 border-hairline bg-surface-2/50 px-4 py-3">
          <h3 className="mb-2 text-xs font-bold tracking-wide text-muted uppercase">
            More numbers
          </h3>
          <MoreNumbers kpis={rest} />
        </div>
      )}
    </div>
  );
}

/** Secondary figures as a compact list, in K/M with the exact value on hover. */
export function MoreNumbers({ kpis }: { kpis: StatItem[] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-2 min-[480px]:grid-cols-2 lg:grid-cols-4">
      {kpis.map((k) => (
        <div
          key={k.key}
          className="flex items-baseline justify-between gap-3 border-b border-hairline pb-1.5"
        >
          <dt className="text-sm text-muted">{k.label}</dt>
          <dd
            className="m-0 font-display text-lg tabular"
            title={k.value === null ? undefined : formatNumber(k.value)}
          >
            {k.value === null ? (
              <span className="text-sm font-normal text-muted">{missing(k)}</span>
            ) : (
              formatShort(k.value)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
