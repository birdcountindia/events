import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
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

/**
 * Event colours. Counts that share a day always get different colours, so the
 * first two (deep forest green and bright mustard) contrast strongly; blue and
 * coral are used only when three or more counts meet.
 */
const COLOURS = [
  { bg: 'var(--forest)', fg: '#fff' },
  { bg: 'var(--mustard)', fg: 'var(--on-accent)' },
  { bg: 'var(--blue)', fg: '#fff' },
  { bg: 'var(--coral)', fg: '#fff' },
] as const;

/**
 * Colour index per event in a month: in date order, each takes the first
 * colour not already used by a count it overlaps.
 */
function assignColours(events: EventWithStatus[]): Map<string, number> {
  const colour = new Map<string, number>();
  for (const e of events) {
    const taken = new Set(
      events
        .filter((o) => colour.has(o.slug) && o.startDate <= e.endDate && e.startDate <= o.endDate)
        .map((o) => colour.get(o.slug)!),
    );
    let i = 0;
    while (taken.has(i) && i < COLOURS.length - 1) i++;
    colour.set(e.slug, i);
  }
  return colour;
}

/** One colour fills the cell; two or more split it along the diagonal. */
function cellStyle(indices: number[]): CSSProperties | undefined {
  if (indices.length === 0) return undefined;
  const first = COLOURS[indices[0]!]!;
  if (indices.length === 1) return { background: first.bg, color: first.fg };
  const step = 100 / indices.length;
  const stops = indices
    .map((c, i) => `${COLOURS[c]!.bg} ${i * step}% ${(i + 1) * step}%`)
    .join(', ');
  return { background: `linear-gradient(135deg, ${stops})` };
}

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

/** Events that cover a given day (sub-events shown, not their festival parent). */
const onDay = (events: EventWithStatus[], day: string) =>
  events.filter((e) => e.startDate <= day && day <= e.endDate);

/**
 * Year calendar: every count on its dates, one month per card. Days with a
 * count take that count's colour (counts on the same day split the cell
 * diagonally); each month lists its counts as links with matching colours.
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
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-3 border border-line" style={cellStyle([0])} />
            <span aria-hidden className="-ml-1 size-3 border border-line" style={cellStyle([1])} />
            Each count has its own colour
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-3 border border-line" style={cellStyle([0, 1])} />
            Two counts on the same day
          </li>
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
  const colours = assignColours(inMonth);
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
          const hits = onDay(inMonth, day);
          const shared = hits.length > 1;
          return (
            <span
              key={day}
              title={hits.map((e) => e.name).join(' + ') || undefined}
              data-events={hits.length || undefined}
              style={cellStyle(hits.map((e) => colours.get(e.slug) ?? 0))}
              className={cn(
                'grid aspect-square place-items-center',
                hits.length > 0 && 'font-semibold',
                day === today && 'outline-2 outline-coral -outline-offset-2',
              )}
            >
              {shared ? (
                // A small chip keeps the date readable over both colours.
                <span className="bg-surface px-0.5 leading-tight text-ink">{i + 1}</span>
              ) : (
                i + 1
              )}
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
                className="mt-1.5 size-2.5 shrink-0 border border-line"
                style={{ background: COLOURS[colours.get(e.slug) ?? 0]!.bg }}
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
