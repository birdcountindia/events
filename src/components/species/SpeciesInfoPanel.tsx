import type { ReactNode } from 'react';
import type { SpeciesStatus, SpeciesSummary } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatFrequency } from '@/lib/format';
import { bowSpeciesUrl, ebirdSpeciesUrl, soibSpeciesUrl } from '@/lib/externalLinks';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { CONTRIBUTOR_UNKNOWN, photoSourceLabel } from '@/content/speciesPhotos';

/** What the panel knows about how widely the species was reported. */
export interface SpeciesReporting {
  /** The count being looked at; undefined = across every count. */
  eventName?: string;
  /** Rank by reporting frequency within that count (1 = most reported). */
  rank?: number | null;
  /** Species with a reporting frequency in that count. */
  rankOf?: number;
  /** Names of every count that recorded the species, newest first. */
  recordedAt: string[];
}

interface SpeciesInfoPanelProps {
  species: SpeciesSummary;
  reporting: SpeciesReporting;
  /** Photographer from the contributor sheet; undefined when unknown. */
  contributor?: string | null;
  className?: string;
}

const IUCN_CODE: Record<string, string> = {
  'Critically Endangered': 'CR',
  Endangered: 'EN',
  Vulnerable: 'VU',
  'Near Threatened': 'NT',
  'Least Concern': 'LC',
  'Data Deficient': 'DD',
};

/** Chip colour: threatened categories stand out. */
const IUCN_TONE: Record<string, string> = {
  CR: 'bg-coral text-white',
  EN: 'bg-coral text-white',
  VU: 'bg-orange text-on-accent',
  NT: 'bg-mustard text-on-accent',
  LC: 'bg-forest text-white',
};

const SOIB_NOTE: Record<string, string> = {
  High: 'Of high conservation concern in India; needs urgent attention.',
  Moderate: 'Of moderate conservation concern in India.',
  Low: 'Of low conservation concern in India.',
};

function endemism(s: SpeciesStatus): { value: string; note?: string } {
  const where = s.endemicity && s.endemicity !== 'Non-endemic' ? s.endemicity : null;
  if (s.endemicToIndia)
    return { value: 'Endemic to India', note: where ? `Found only in: ${where}.` : undefined };
  if (s.endemicToSubcontinent)
    return {
      value: 'Endemic to the Indian subcontinent',
      note: where ? `Region: ${where}.` : undefined,
    };
  if (s.endemicToHimalaya)
    return { value: 'Endemic to the Himalaya', note: where ? `Region: ${where}.` : undefined };
  return { value: 'Not endemic', note: 'Also found outside the Indian subcontinent.' };
}

/**
 * Everything known about a species, for the enlarged photo view: names,
 * reference links, how widely BCI counts reported it, and its classification
 * in the State of India's Birds reference sheet. Missing values say so; they
 * are never shown as zero.
 */
export function SpeciesInfoPanel({
  species,
  reporting,
  contributor,
  className,
}: SpeciesInfoPanelProps) {
  const s = species.status;
  const code = species.ebirdCode;
  const links = code
    ? [
        ...(s?.soib ? [{ label: 'SoIB factsheet', href: soibSpeciesUrl(code) }] : []),
        { label: 'Birds of the World', href: bowSpeciesUrl(code) },
        { label: 'eBird species page', href: ebirdSpeciesUrl(code, 'IN') },
      ]
    : [];
  const iucnCode = s?.iucn ? IUCN_CODE[s.iucn] : undefined;
  const endemic = s ? endemism(s) : null;
  const freq = species.frequency ?? null;
  const { recordedAt } = reporting;

  return (
    <div className={cn('space-y-5 text-sm', className)}>
      <header>
        <h2 className="font-display text-2xl leading-tight">{species.commonName}</h2>
        {species.scientificName && (
          <p className="mt-0.5 text-base text-muted italic">{species.scientificName}</p>
        )}
        {links.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-semibold">
            {links.map((l) => (
              <ExternalLink key={l.href} href={l.href}>
                {l.label}
              </ExternalLink>
            ))}
          </p>
        )}
      </header>

      <section aria-labelledby="sp-reporting">
        <h3
          id="sp-reporting"
          className="mb-1.5 text-xs font-bold tracking-wide text-muted uppercase"
        >
          Reporting frequency
        </h3>
        {freq === null ? (
          <p className="text-muted">
            {recordedAt.length
              ? 'Not available for this count.'
              : 'Not recorded in any BCI count yet.'}
          </p>
        ) : (
          <>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-3xl tabular">{formatFrequency(freq)}</span>
              <span className="text-muted">
                {reporting.eventName
                  ? `of checklists in ${reporting.eventName}`
                  : 'of checklists, averaged across BCI counts'}
              </span>
            </p>
            <div className="mt-1.5 h-2 border border-line bg-surface-2" aria-hidden>
              {/* At least a sliver, so a rarely reported species still shows. */}
              <div
                className="h-full bg-forest"
                style={{ width: `${Math.min(Math.max(freq, 0.5), 100)}%` }}
              />
            </div>
            {reporting.eventName && reporting.rank && reporting.rankOf ? (
              <p className="mt-3 flex items-center gap-3" data-species-rank>
                <span className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-full bg-forest px-3 font-display text-lg whitespace-nowrap text-white tabular">
                  {reporting.rank.toLocaleString('en-IN')}
                </span>
                <span className="leading-snug text-muted">
                  <span className="font-semibold text-ink">Rank</span> by how often it was reported,
                  among {reporting.rankOf.toLocaleString('en-IN')} species in this count
                </span>
              </p>
            ) : null}
          </>
        )}
      </section>

      <section aria-labelledby="sp-status">
        <h3 id="sp-status" className="mb-1.5 text-xs font-bold tracking-wide text-muted uppercase">
          Conservation status
        </h3>
        {s ? (
          <dl className="divide-y divide-hairline border-y border-hairline">
            <Row term="IUCN Red List">
              <span className="flex flex-wrap items-center gap-2">
                {iucnCode && (
                  <span
                    className={cn(
                      'px-1.5 py-0.5 text-xs font-bold',
                      IUCN_TONE[iucnCode] ?? 'border border-line',
                    )}
                  >
                    {iucnCode}
                  </span>
                )}
                {s.iucn ?? 'Not available'}
              </span>
              {s.iucn === 'Not recognized' && (
                <Note>IUCN does not treat this as a separate species.</Note>
              )}
            </Row>
            <Row term="SoIB priority">
              {s.soib ? `${s.soib} priority` : 'Not assessed'}
              <Note>
                {s.soib
                  ? SOIB_NOTE[s.soib]
                  : 'State of India’s Birds 2023 did not have enough data to assess it.'}
              </Note>
            </Row>
            <Row term="Endemic">
              {endemic!.value}
              {endemic!.note && <Note>{endemic!.note}</Note>}
            </Row>
            <Row term="Migratory status">{s.migratory ?? 'Not available'}</Row>
          </dl>
        ) : (
          <p className="text-muted">
            Classification unavailable: this species isn’t on the State of India’s Birds India
            checklist.
          </p>
        )}
      </section>

      <section aria-labelledby="sp-photo">
        <h3 id="sp-photo" className="mb-1.5 text-xs font-bold tracking-wide text-muted uppercase">
          Photo
        </h3>
        <p>{contributor ? photoSourceLabel(contributor) : CONTRIBUTOR_UNKNOWN}</p>
        <p className="mt-0.5 text-xs text-muted">
          All rights reserved by {contributor ?? 'the photographer'}; not to be reused without
          permission.
        </p>
      </section>

      <p className="border-t border-hairline pt-3 text-xs text-muted">
        Frequencies: share of checklists reporting the species, from BCI count results. Status:
        State of India’s Birds reference sheet (India).
      </p>
    </div>
  );
}

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-2">
      <dt className="font-semibold">{term}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <span className="mt-0.5 block text-xs text-muted">{children}</span>
);
