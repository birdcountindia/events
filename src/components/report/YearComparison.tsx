import type { YearPoint } from '@/api/types';
import { formatNumber, formatPercentChange, percentChange } from '@/lib/format';

const ROWS: { key: keyof YearPoint; label: string }[] = [
  { key: 'eBirders', label: 'eBirders' },
  { key: 'checklists', label: 'Checklists' },
  { key: 'species', label: 'Species' },
  { key: 'districts', label: 'Districts' },
];

/** Year-on-year comparison table (this edition vs the previous one). */
export function YearComparison({ current, previous }: { current: YearPoint; previous: YearPoint }) {
  const rows = ROWS.filter((r) => current[r.key] != null || previous[r.key] != null);
  return (
    <div className="overflow-x-auto border-2 border-line">
      <table className="w-full text-sm tabular">
        <caption className="sr-only">
          {previous.year} compared with {current.year}
        </caption>
        <thead className="bg-surface-2 text-left text-xs uppercase">
          <tr>
            <th scope="col" className="px-2.5 py-2.5 sm:px-4">
              Metric
            </th>
            <th scope="col" className="px-2.5 py-2.5 sm:px-4 text-right">
              {previous.year}
            </th>
            <th scope="col" className="px-2.5 py-2.5 sm:px-4 text-right">
              {current.year}
            </th>
            <th scope="col" className="px-2.5 py-2.5 sm:px-4 text-right">
              Change
            </th>
          </tr>
        </thead>
        <tbody className="bg-surface">
          {rows.map((r) => {
            const a = previous[r.key] as number | null | undefined;
            const b = current[r.key] as number | null | undefined;
            return (
              <tr key={r.key} className="border-t border-hairline">
                <th scope="row" className="px-2.5 py-2.5 sm:px-4 text-left font-semibold">
                  {r.label}
                </th>
                <td className="px-2.5 py-2.5 sm:px-4 text-right">{formatNumber(a)}</td>
                <td className="px-2.5 py-2.5 sm:px-4 text-right font-semibold">
                  {formatNumber(b)}
                </td>
                <td className="px-2.5 py-2.5 sm:px-4 text-right">
                  {formatPercentChange(percentChange(b, a))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
