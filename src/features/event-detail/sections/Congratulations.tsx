import { Link } from 'react-router-dom';
import type { EventWithStatus } from '@/hooks/queries';
import { formatNumber } from '@/lib/format';

/**
 * A short thank-you under the event's name: a handwritten line (the site's
 * margin-note hand) over a plain sentence, set off by a thin mustard rule.
 * After the count it gives the number of eBirders and links to their names.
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
  const [heading, line] =
    event.status === 'upcoming'
      ? ['Good luck, everyone!', 'Every checklist counts.']
      : event.status === 'ongoing'
        ? ['Well done, everyone counting!', 'Keep the checklists coming.']
        : birders
          ? [
              `Thank you, ${formatNumber(birders)} eBirders!`,
              `Congratulations to all ${formatNumber(birders)} eBirders who took part.`,
            ]
          : ['Thank you, everyone!', 'Congratulations to everyone who took part.'];
  return (
    <div className="mt-5 max-w-xl border-l-2 border-mustard pl-4" data-congratulations>
      <p aria-hidden className="font-hand text-[1.9rem] leading-none font-bold text-ink">
        {heading}
      </p>
      <p className="mt-1 text-sm text-muted">
        {line}{' '}
        {event.status === 'past' && birders ? (
          <Link
            to={namesHref}
            className="whitespace-nowrap font-semibold text-ink underline decoration-mustard decoration-2 underline-offset-4 hover:decoration-ink"
          >
            See their names {namesHref.startsWith('#') ? '↓' : '→'}
          </Link>
        ) : null}
      </p>
    </div>
  );
}
