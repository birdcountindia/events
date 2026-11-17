import { cn } from '@/lib/cn';
import { ExternalLink } from '@/components/ui/ExternalLink';

interface Term {
  term: string;
  meaning: string;
  /** What to search Google for (the term alone is often ambiguous). */
  search: string;
}

/** Terms used on event and report pages, in plain words. */
const TERMS: Term[] = [
  {
    term: 'Bird count',
    meaning:
      'An event where many people go birdwatching over the same days and record what they see, so the results can be put together.',
    search: 'bird count citizen science',
  },
  {
    term: 'eBird',
    meaning:
      'A free online platform, run by the Cornell Lab of Ornithology, where birdwatchers record the birds they see and hear.',
    search: 'eBird Cornell Lab',
  },
  {
    term: 'eBirder',
    meaning: 'Someone who submitted at least one checklist to eBird during the count.',
    search: 'what is an eBirder',
  },
  {
    term: 'Checklist',
    meaning:
      'A list of the birds seen or heard at one place over one stretch of time, submitted to eBird.',
    search: 'eBird checklist',
  },
  {
    term: 'Complete checklist',
    meaning:
      'A checklist where the birder reported every species they could identify, not just some of them. These are the most useful for analysis.',
    search: 'eBird complete checklist meaning',
  },
  {
    term: 'Unique checklist',
    meaning:
      'Birders out together can share one checklist; unique checklists count each shared outing only once.',
    search: 'eBird shared checklist unique checklist',
  },
  {
    term: 'Species',
    meaning: 'The number of different kinds of birds reported during the count.',
    search: 'bird species definition',
  },
  {
    term: 'Observations',
    meaning: 'Every species entry on every checklist, added up.',
    search: 'eBird observations',
  },
  {
    term: 'Locations',
    meaning: 'The number of different places from which checklists were submitted.',
    search: 'eBird hotspot personal location',
  },
  {
    term: 'Person-hours',
    meaning: 'The total time everyone spent birdwatching, added together.',
    search: 'person-hours meaning',
  },
  {
    term: 'Reporting frequency',
    meaning:
      'The share of checklists that recorded a species. A bird on 50% of checklists was reported on every other list.',
    search: 'eBird frequency of reporting',
  },
  {
    term: 'SoIB priority',
    meaning:
      'State of India’s Birds classes species as High, Moderate or Low priority for conservation in India, based on how their numbers and range are changing.',
    search: "State of India's Birds 2023 priority species",
  },
  {
    term: 'IUCN Red List',
    meaning:
      'The global list of species’ risk of extinction, from Least Concern through Near Threatened, Vulnerable and Endangered to Critically Endangered.',
    search: 'IUCN Red List categories',
  },
  {
    term: 'Endemic',
    meaning:
      'Found naturally in only one region, such as India or the Western Ghats, and nowhere else.',
    search: 'endemic bird species India',
  },
  {
    term: 'Migratory status',
    meaning:
      'Whether a species lives in India all year (resident) or visits for part of it, such as winter migrants.',
    search: 'bird migratory status resident winter migrant',
  },
  {
    term: 'Macaulay Library',
    meaning:
      'The Cornell Lab of Ornithology’s archive of wildlife photos, sounds and videos, many of them uploaded with eBird checklists.',
    search: 'Macaulay Library Cornell Lab',
  },
];

const googleSearchUrl = (query: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(query)}`;

/** "Words used on this page": each term with its meaning and a Google search link. */
export function Glossary({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="glossary-title"
      className={cn('border-t-2 border-line pt-6', className)}
      id="glossary"
    >
      <h2 id="glossary-title" className="font-display text-2xl">
        Words used on this page
      </h2>
      <p className="mt-1 mb-5 text-sm text-muted">
        What the terms mean. Each links to a Google search for more.
      </p>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {TERMS.map((t) => (
          <div key={t.term} className="border-l-4 border-mustard pl-3">
            <dt className="font-semibold">
              <ExternalLink href={googleSearchUrl(t.search)}>{t.term}</ExternalLink>
            </dt>
            <dd className="mt-0.5 text-sm text-muted">{t.meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
