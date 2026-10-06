import type { Partner } from '@/api/types';
import { ExternalIcon, ImageIcon } from '@/components/icons';
import { PartnerLogo } from '@/components/events/PartnerLogo';

const PER_ROW = 5;

interface PartnerGridProps {
  partners: Partner[];
  /** Reserve at least this many tiles; empty ones show a "logo space" slot. */
  minSlots?: number;
  /** Shown above the slots when there are no partners yet. */
  emptyNote?: string;
}

/** Dashed placeholder tile, keeping room for a partner logo yet to be added. */
function EmptySlot() {
  return (
    <li
      aria-hidden
      className="flex min-h-36 flex-col items-center justify-center gap-2 border-2 border-dashed border-hairline p-4 text-center text-muted"
    >
      <ImageIcon className="size-7 opacity-60" />
      <span className="text-xs">Partner logo</span>
    </li>
  );
}

/**
 * "Partners and Collaborators": a logo tile per organisation, padded with
 * empty slots so there's always visible space reserved for more logos.
 */
export function PartnerGrid({ partners, minSlots = PER_ROW, emptyNote }: PartnerGridProps) {
  // Complete the last row on large screens, and never show fewer than minSlots.
  const total = Math.max(minSlots, Math.ceil(partners.length / PER_ROW) * PER_ROW);
  const empty = Math.max(0, total - partners.length);
  return (
    <div>
      {partners.length === 0 && (
        <p className="mb-4 text-sm text-muted">
          {emptyNote ?? 'Partner organisations for this count haven’t been listed yet.'}
        </p>
      )}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {partners.map((p) => {
          const body = (
            <>
              <PartnerLogo partner={p} />
              <span className="text-sm leading-tight font-semibold">{p.name}</span>
              {p.role && <span className="text-xs text-muted">{p.role}</span>}
              {p.url && (
                <>
                  <ExternalIcon className="absolute top-3 right-3 size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </>
              )}
            </>
          );
          const tile =
            'relative flex h-full min-h-36 flex-col items-center justify-center gap-2 border-2 bg-surface p-4 text-center';
          return (
            <li key={p.id}>
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={`${tile} border-line hover:bg-surface-2`}
                >
                  {body}
                </a>
              ) : (
                <div className={`${tile} border-hairline`}>{body}</div>
              )}
            </li>
          );
        })}
        {Array.from({ length: empty }, (_, i) => (
          <EmptySlot key={`slot-${i}`} />
        ))}
      </ul>
    </div>
  );
}
