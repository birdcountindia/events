import { Link } from 'react-router-dom';
import type { EventWithStatus } from '@/hooks/queries';
import { formatNumber } from '@/lib/format';

/**
 * A line under the event's name thanking everyone who took part: with the
 * number of eBirders once the count is over, and a link to their names.
 */
export function Congratulations({
  event,
  namesHref = '#participants',
}: {
  event: EventWithStatus;
  /** Where "See their names" goes (the event page's participants section). */
  namesHref?: string;
}) {
  const birders = event.stats.find((s) => s.key === 'eBirders')?.value ?? null;
  const message =
    event.status === 'upcoming'
      ? 'Good luck to everyone joining in. Every checklist counts!'
      : event.status === 'ongoing'
        ? 'Well done to everyone counting right now. Keep the checklists coming!'
        : birders
          ? `Congratulations and thank you to all ${formatNumber(birders)} eBirders who took part!`
          : 'Congratulations and thank you to everyone who took part!';
  return (
    <p
      className="mt-4 inline-flex max-w-full flex-wrap items-baseline gap-x-3 gap-y-1 border-2 border-line bg-mustard px-3 py-2 font-semibold text-on-accent shadow-brut-sm"
      data-congratulations
    >
      <span>
        <span aria-hidden className="mr-1.5">
          🎉
        </span>
        {message}
      </span>
      {event.status === 'past' && birders ? (
        <Link to={namesHref} className="text-sm underline underline-offset-2">
          See their names {namesHref.startsWith('#') ? '↓' : '→'}
        </Link>
      ) : null}
    </p>
  );
}
