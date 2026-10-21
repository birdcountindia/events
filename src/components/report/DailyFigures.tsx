import type { DayPoint } from '@/api/types';
import { formatDate, formatNumber } from '@/lib/format';

const missing = <span className="text-muted">Not available</span>;
const cell = (v: number | null) => (v === null ? missing : formatNumber(v));

/**
 * Figures for each day of a multi-day count, with a bar for checklists.
 * Values the outputs don't give (e.g. species per day for national counts)
 * read "Not available", never 0.
 */
export function DailyFigures({ days }: { days: DayPoint[] }) {
  const max = Math.max(...days.map((d) => d.checklists ?? 0), 1);
  const hasSpecies = days.some((d) => d.species !== null);
  return (
    <div className="overflow-x-auto border-2 border-line">
      <table className="w-full text-sm tabular">
        <caption className="sr-only">Figures for each day of the count</caption>
        <thead className="bg-surface-2 text-left text-xs uppercase">
          <tr>
            <th scope="col" className="px-3 py-2">
              Day
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              eBirders
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              Checklists
            </th>
            {hasSpecies && (
              <th scope="col" className="px-3 py-2 text-right">
                Species
              </th>
            )}
            <th scope="col" className="hidden w-1/3 px-3 py-2 sm:table-cell">
              <span className="sr-only">Checklists, as a bar</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.day} className="border-t border-hairline bg-surface">
              <th scope="row" className="px-3 py-2 text-left font-medium whitespace-nowrap">
                Day {d.day}
                {d.date && (
                  <span className="ml-2 font-normal text-muted">
                    <time dateTime={d.date}>{formatDate(d.date)}</time>
                  </span>
                )}
              </th>
              <td className="px-3 py-2 text-right">{cell(d.eBirders)}</td>
              <td className="px-3 py-2 text-right">{cell(d.checklists)}</td>
              {hasSpecies && <td className="px-3 py-2 text-right">{cell(d.species)}</td>}
              <td aria-hidden className="hidden px-3 py-2 sm:table-cell">
                <span className="block h-2.5 bg-hairline">
                  <span
                    className="block h-full bg-[var(--chart-1)]"
                    style={{ width: `${((d.checklists ?? 0) / max) * 100}%` }}
                  />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
