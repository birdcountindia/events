import type { PartnerLogoEntry } from '@/content/eventPartners';

/**
 * Partner and collaborator logos, logo only: each in a square panel of the
 * same size, filling as much of it as it can without being stretched
 * (object-contain). The organisation is named in the alt text.
 */
export function PartnersAndCollaborators({
  logos,
  emptyNote = 'Partner organisations for this count haven’t been listed yet.',
}: {
  logos: PartnerLogoEntry[];
  emptyNote?: string;
}) {
  if (logos.length === 0) return <p className="text-sm text-muted">{emptyNote}</p>;
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5" data-partner-logos>
      {logos.map((l) => (
        <li key={l.code} className="aspect-square border-2 border-line bg-forest p-3">
          <img
            src={l.src}
            alt={l.name}
            width={500}
            height={500}
            loading="lazy"
            decoding="async"
            className="size-full object-contain"
          />
        </li>
      ))}
    </ul>
  );
}
