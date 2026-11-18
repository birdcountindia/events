import { cn } from '@/lib/cn';
import { ExternalLink } from '@/components/ui/ExternalLink';

interface Term {
  term: string;
  meaning: string;
  /** What to search Google for (the term alone is often ambiguous). */
  search: string;
}

/**
 * Terms used on event and report pages that a newcomer to birding may not
 * know. Everyday ones (bird count, eBird, eBirder, checklist, species) are
 * left out.
 */
const TERMS: Term[] = [
  {
    term: 'Complete checklist',
    meaning: 'Every species the birder could identify was reported. Best for analysis.',
    search: 'eBird complete checklist meaning',
  },
  {
    term: 'Unique checklist',
    meaning: 'A checklist shared by birders out together, counted once.',
    search: 'eBird shared checklist unique checklist',
  },
  {
    term: 'Observations',
    meaning: 'Every species entry on every checklist, added up.',
    search: 'eBird observations',
  },
  {
    term: 'Locations',
    meaning: 'Different places checklists were submitted from.',
    search: 'eBird hotspot personal location',
  },
  {
    term: 'Person-hours',
    meaning: 'Time everyone spent birding, added together.',
    search: 'person-hours meaning',
  },
  {
    term: 'Reporting frequency',
    meaning: 'Share of checklists that recorded a species.',
    search: 'eBird frequency of reporting',
  },
  {
    term: 'SoIB priority',
    meaning: 'State of India’s Birds conservation priority: High, Moderate or Low.',
    search: "State of India's Birds 2023 priority species",
  },
  {
    term: 'IUCN Red List',
    meaning: 'Global extinction risk, from Least Concern to Critically Endangered.',
    search: 'IUCN Red List categories',
  },
  {
    term: 'Endemic',
    meaning: 'Found naturally in only one region, such as India or the Western Ghats.',
    search: 'endemic bird species India',
  },
  {
    term: 'Migratory status',
    meaning: 'Resident all year, or a visitor for part of it (e.g. winter migrant).',
    search: 'bird migratory status resident winter migrant',
  },
  {
    term: 'Macaulay Library',
    meaning: 'The Cornell Lab’s archive of wildlife photos, sounds and videos.',
    search: 'Macaulay Library Cornell Lab',
  },
];

const googleSearchUrl = (query: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(query)}`;

/** "Words used on this page": a compact list of terms, each linked to a Google search. */
export function Glossary({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="glossary-title"
      className={cn('border-t-2 border-line pt-5', className)}
      id="glossary"
    >
      <h2 id="glossary-title" className="font-display text-lg">
        Words used on this page
      </h2>
      <p className="mt-0.5 mb-3 text-xs text-muted">Each term links to a Google search for more.</p>
      <dl className="grid gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
        {TERMS.map((t) => (
          <div key={t.term} className="border-l-2 border-mustard pl-2">
            <dt className="text-sm font-semibold">
              <ExternalLink href={googleSearchUrl(t.search)}>{t.term}</ExternalLink>
            </dt>
            <dd className="text-muted">{t.meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
