import { formatNumber } from '@/lib/format';

interface Row {
  label: string;
  value: number | null | undefined;
  swatch?: string;
  /** Formats the value (default: whole numbers). */
  format?: (value: number | null | undefined) => string;
}

/** Shared tooltip body for Recharts (pass via `content`). Text uses ink tokens, not series colours. */
export function ChartTooltipCard({
  title,
  rows,
  note,
}: {
  title: string;
  rows: Row[];
  note?: string;
}) {
  return (
    <div className="border-2 border-line bg-surface px-3 py-2 text-xs shadow-brut-sm">
      <p className="mb-1 text-sm font-bold">{title}</p>
      <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 tabular">
        {rows.map((r) => (
          <div key={r.label} className="contents">
            <dt className="flex items-center gap-1.5 text-muted">
              {r.swatch && (
                <span aria-hidden className="size-2.5" style={{ background: r.swatch }} />
              )}
              {r.label}
            </dt>
            <dd className="text-right font-semibold">{(r.format ?? formatNumber)(r.value)}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-1 text-muted">{note}</p>}
    </div>
  );
}
