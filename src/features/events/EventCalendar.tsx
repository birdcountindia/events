import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { EventCategory } from '@/api/types';
import type { EventWithStatus } from '@/hooks/queries';
import { useToday } from '@/hooks/queries';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/format';
import { ChevronLeft, ChevronRight } from '@/components/icons';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** One colour per kind of count (also used in the legend). */
const CATEGORY_STYLE: Record<EventCategory, { cell: string; dot: string; label: string }> = {
  main: { cell: 'bg-mustard text-on-accent', dot: 'bg-mustard', label: 'Main event' },
  regional: { cell: 'bg-forest text-white', dot: 'bg-forest', label: 'Regional event' },
  partner: { cell: 'bg-blue text-white', dot: 'bg-blue', label: 'Partner event' },
};

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

/** Events that cover a given day (sub-events shown, not their festival parent). */
const onDay = (events: EventWithStatus[], day: string) =>
  events.filter((e) => e.startDate <= day && day <= e.endDate);

/**
 * Year calendar: every count on its dates, one month per card. Days with a
 * count are coloured by its kind; each month lists its counts as links.
 * Festival pages that span months (e.g. Bihu) are left out; their counts
 * appear on their own dates.
 */
export function EventCalendar({ events }: { events: EventWithStatus[] }) {
  const today = useToday();
  const shown = useMemo(() => events.filter((e) => !e.subEvents?.length), [events]);
  const years = useMemo(() => {
    const set = new Set<number>();
    for (const e of shown) {
      for (let y = Number(e.startDate.slice(0, 4)); y <= Number(e.endDate.slice(0, 4)); y++) {
        set.add(y);
      }
    }
    return [...set].sort((a, b) => a - b);
  }, [shown]);
  const thisYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(() =>
    years.includes(thisYear) ? thisYear : (years.at(-1) ?? thisYear),
  );
  const index = years.indexOf(year);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setYear(years[index - 1]!)}
            disabled={index <= 0}
            className="grid size-9 place-items-center border-2 border-line bg-surface disabled:opacity-40"
            aria-label="Previous year"
          >
            <ChevronLeft className="size-4" />
          </button>
          <h2 className="min-w-20 text-center font-display text-3xl tabular" aria-live="polite">
            {year}
          </h2>
          <button
            type="button"
            onClick={() => setYear(years[index + 1]!)}
            disabled={index < 0 || index >= years.length - 1}
            className="grid size-9 place-items-center border-2 border-line bg-surface disabled:opacity-40"
            aria-label="Next year"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Legend">
          {Object.values(CATEGORY_STYLE).map((c) => (
            <li key={c.label} className="flex items-center gap-1.5">
              <span aria-hidden className={cn('size-3 border border-line', c.dot)} />
              {c.label}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-3 border-2 border-coral" />
            Today
          </li>
        </ul>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MONTHS.map((name, m) => (
          <MonthCard key={name} year={year} month={m} name={name} events={shown} today={today} />
        ))}
      </ol>
    </div>
  );
}

function MonthCard({
  year,
  month,
  name,
  events,
  today,
}: {
  year: number;
  month: number;
  name: string;
  events: EventWithStatus[];
  today: string;
}) {
  const first = iso(year, month, 1);
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const last = iso(year, month, days);
  const inMonth = events
    .filter((e) => e.startDate <= last && e.endDate >= first)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  // Monday-first offset of the 1st.
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;

  return (
    <li
      className={cn(
        'border-2 border-line bg-surface p-4',
        inMonth.length === 0 && 'border-hairline opacity-80',
      )}
    >
      <h3 className="mb-2 flex items-baseline justify-between font-display text-lg">
        {name}
        <span className="font-sans text-xs font-semibold text-muted">
          {inMonth.length ? `${inMonth.length} ${inMonth.length === 1 ? 'count' : 'counts'}` : ''}
        </span>
      </h3>
      <div className="grid grid-cols-7 gap-0.5 text-center text-[0.7rem] tabular" aria-hidden>
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-1 font-bold text-muted">
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = iso(year, month, i + 1);
          const hits = onDay(events, day);
          const style = hits[0] ? CATEGORY_STYLE[hits[0].category].cell : '';
          return (
            <span
              key={day}
              title={hits.map((e) => e.name).join(', ') || undefined}
              className={cn(
                'grid aspect-square place-items-center',
                style,
                hits.length > 1 && 'ring-2 ring-line ring-inset',
                day === today && 'outline-2 outline-coral -outline-offset-2',
              )}
            >
              {i + 1}
            </span>
          );
        })}
      </div>
      {inMonth.length > 0 ? (
        <ul className="mt-3 space-y-1.5 border-t border-hairline pt-3 text-sm">
          {inMonth.map((e) => (
            <li key={e.slug} className="flex items-start gap-2">
              <span
                aria-hidden
                className={cn('mt-1.5 size-2.5 shrink-0', CATEGORY_STYLE[e.category].dot)}
              />
              <span className="min-w-0">
                <Link to={`/events/${e.slug}`} className="font-semibold hover:underline">
                  {e.shortName ?? e.name}
                </Link>
                <span className="block text-xs text-muted">
                  {formatDateRange(e.startDate, e.endDate)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 border-t border-hairline pt-3 text-xs text-muted">No counts.</p>
      )}
    </li>
  );
}
