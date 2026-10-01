import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/format';
import { BellIcon } from '@/components/icons';
import { useEvents } from '@/hooks/queries';
import { useDismiss } from '@/hooks/useDismiss';

/** Bell menu listing what's happening now and coming up next (derived from event dates). */
export function NotificationsMenu() {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const { data: events } = useEvents();

  const items = useMemo(
    () =>
      (events ?? [])
        .filter((e) => e.status !== 'past' && !e.parentSlug)
        .slice(0, 5)
        .map((e) => ({
          slug: e.slug,
          title:
            e.status === 'ongoing'
              ? `${e.shortName ?? e.name} is happening now`
              : `${e.shortName ?? e.name} is coming up`,
          when: formatDateRange(e.startDate, e.endDate),
          ongoing: e.status === 'ongoing',
        })),
    [events],
  );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Notifications${items.length ? `, ${items.length} updates` : ''}`}
        className="relative grid size-10 place-items-center rounded-full hover:bg-surface-2"
      >
        <BellIcon className="size-5" />
        {items.length > 0 && (
          <span
            aria-hidden
            className="absolute top-2 right-2 size-2 rounded-full bg-coral ring-2 ring-bg"
          />
        )}
      </button>
      {open && (
        <div
          id={id}
          className="absolute top-[calc(100%+8px)] right-0 z-50 w-[min(20rem,calc(100vw-2rem))] border-2 border-line bg-surface shadow-brut"
        >
          <p className="border-b border-hairline px-4 py-2.5 font-display text-base">Updates</p>
          {items.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted">
              No counts are on right now. Check back soon!
            </p>
          ) : (
            <ul>
              {items.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={`/events/${item.slug}`}
                    onClick={close}
                    className="flex gap-3 px-4 py-3 hover:bg-surface-2"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'mt-1.5 size-2 shrink-0 rounded-full',
                        item.ongoing ? 'bg-forest-text' : 'bg-orange',
                      )}
                    />
                    <span>
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span className="block text-xs text-muted">{item.when}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
