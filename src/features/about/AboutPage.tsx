import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useEvents } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ButtonLink } from '@/components/ui/Button';
import { PhotoCredit } from '@/components/media/PhotoCredit';
import { RawDataCsvButton } from '@/components/data/RawDataCsvButton';
import { HORNBILL_PHOTO } from '@/content/photos';
import { PartnerGrid } from '@/components/report/PartnerGrid';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Partner } from '@/api/types';
import { Highlighter } from '@/components/collage/Highlighter';
import { Binoculars, Feather, PinDoodle } from '@/components/collage/doodles';
import { DataDisclaimer } from '@/components/ui/Disclaimers';

const STEPS = [
  {
    icon: PinDoodle,
    title: 'Pick a place',
    body: 'Your balcony, a campus, a lake, a forest trail. Any spot works.',
  },
  {
    icon: Binoculars,
    title: 'Count the birds',
    body: 'Watch for at least 15 minutes and note every bird you see or hear.',
  },
  {
    icon: Feather,
    title: 'Share your list',
    body: 'Upload a complete checklist to eBird (ebird.org/india). Every list adds to the picture.',
  },
];

const CATEGORIES = {
  main: {
    title: 'Main events',
    body: 'Nationwide counts open to everyone, such as the Great Backyard Bird Count.',
  },
  regional: {
    title: 'Regional events',
    body: 'Counts tied to a state or festival, from Onam in Kerala to Bihu in Assam.',
  },
  partner: {
    title: 'Partner events',
    body: 'Counts run with partner groups, such as the Himalayan Bird Count.',
  },
} as const;

export default function AboutPage() {
  usePageTitle('About BCI');
  const { data: events, isPending } = useEvents();
  // Every organisation that partners on any count, listed once.
  const partners = useMemo(() => {
    const seen = new Map<string, Partner>();
    for (const e of events ?? [])
      for (const p of e.partners) if (!seen.has(p.id)) seen.set(p.id, p);
    return [...seen.values()];
  }, [events]);
  const counts = useMemo(() => {
    const c = { main: 0, regional: 0, partner: 0 };
    for (const e of events ?? []) c[e.category] += 1;
    return c;
  }, [events]);

  return (
    <div className="mx-auto max-w-6xl space-y-14">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About BCI' }]} />

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <SectionHeading level={1} size="lg" title="About Bird Count India" />
          <p className="mt-5 text-lg leading-relaxed">
            Bird Count India brings people together through bird counts: simple, repeatable events
            where anyone can watch birds for a while and share what they saw. Thousands of these
            lists, collected year after year, tell us where birds are, how many there are, and how
            that is changing.
          </p>
          <p className="mt-6">
            <Highlighter className="text-2xl">Real people. Real birds. Real impact.</Highlighter>
          </p>
        </div>
        <figure className="m-0 mx-auto w-full max-w-md">
          <img
            src={HORNBILL_PHOTO.src}
            alt={HORNBILL_PHOTO.alt}
            width={HORNBILL_PHOTO.width}
            height={HORNBILL_PHOTO.height}
            loading="lazy"
            decoding="async"
            style={{ aspectRatio: `${HORNBILL_PHOTO.width} / ${HORNBILL_PHOTO.height}` }}
            className="h-auto w-full border-2 border-line object-cover shadow-brut"
          />
          <figcaption>
            <PhotoCredit photo={HORNBILL_PHOTO} className="mt-2" />
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="how-title">
        <SectionHeading id="how-title" title="How a count works" sparks className="mb-6" />
        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="border-2 border-line bg-surface p-5 shadow-brut-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-display text-4xl text-muted">0{i + 1}</span>
                <Icon className="h-9 w-10 text-ink" />
              </div>
              <p className="font-display text-xl">{title}</p>
              <p className="mt-1 text-sm text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="kinds-title">
        <SectionHeading id="kinds-title" title="Kinds of counts" sparks className="mb-6" />
        <ul className="grid gap-5 md:grid-cols-3">
          {(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).map((key) => (
            <li key={key} className="border-2 border-hairline bg-surface p-5">
              <p className="font-display text-5xl tabular">{events ? counts[key] : '–'}</p>
              <p className="mt-1 font-display text-xl">{CATEGORIES[key].title}</p>
              <p className="mt-1 text-sm text-muted">{CATEGORIES[key].body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="data-title"
        className="flex flex-col gap-5 border-2 border-line bg-surface p-6 shadow-brut-sm md:flex-row md:items-center md:justify-between"
      >
        <div className="max-w-xl">
          <h2 id="data-title" className="font-display text-2xl">
            Raw data
          </h2>
          <p className="mt-2 text-sm text-muted">
            Download checklists, species and eBirder counts for every event and region as a
            spreadsheet-ready CSV file. Per-event summaries and timelines are on{' '}
            <Link to="/explore-data" className="font-semibold underline">
              Explore Data
            </Link>
            .
          </p>
        </div>
        <RawDataCsvButton />
      </section>

      <section className="flex flex-col items-start gap-4 border-2 border-line bg-promo p-6 text-promo-ink sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-3xl">Join the next count</p>
          <p className="mt-1 text-sm">
            No experience needed. Beginners are welcome at every event.
          </p>
        </div>
        <ButtonLink to="/events?status=upcoming" variant="primary" arrow>
          See upcoming counts
        </ButtonLink>
      </section>

      <section aria-labelledby="partners-title">
        <SectionHeading
          id="partners-title"
          title="Partners and collaborators"
          description="Organisations that run, host and support Bird Count India counts across the country."
          sparks
          className="mb-6"
        />
        {isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <PartnerGrid
            partners={partners}
            minSlots={10}
            emptyNote="Partner organisations will be listed here."
          />
        )}
      </section>
      <DataDisclaimer />
    </div>
  );
}
