import type { Partner } from '@/api/types';
import { ExternalIcon } from '@/components/icons';
import { PartnerLogo } from '@/components/events/PartnerLogo';

/** "Partners and Collaborators" (wireframes 2–6). */
export function PartnerGrid({ partners }: { partners: Partner[] }) {
  if (partners.length === 0) {
    return (
      <p className="border-2 border-dashed border-hairline p-5 text-sm text-muted">
        Partner organisations for this count haven’t been listed yet.
      </p>
    );
  }
  return (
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
        return (
          <li key={p.id}>
            {p.url ? (
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer noopener"
                className="relative flex h-full flex-col items-center gap-2 border-2 border-line bg-surface p-4 text-center hover:bg-surface-2"
              >
                {body}
              </a>
            ) : (
              <div className="relative flex h-full flex-col items-center gap-2 border-2 border-hairline bg-surface p-4 text-center">
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
