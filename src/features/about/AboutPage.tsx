import { useMemo } from 'react';
import { useEvents, usePartners } from '@/hooks/queries';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { PartnerGrid } from '@/components/report/PartnerGrid';
import { Highlighter } from '@/components/collage/Highlighter';
import { HandNote } from '@/components/collage/HandNote';
import { KingfisherCharacter } from '@/components/collage/birds';
import { Binoculars, Feather, PinDoodle } from '@/components/collage/doodles';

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
    body: 'Upload a complete checklist to eBird. Every list adds to the picture.',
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
  const { data: events } = useEvents();
  const partners = usePartners();
  const counts = useMemo(() => {
    const c = { main: 0, regional: 0, partner: 0 };
    for (const e of events ?? []) c[e.category] += 1;
    return c;
  }, [events]);

  return (
    <div className="mx-auto max-w-6xl space-y-14">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About BCI' }]} />

      <section className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <SectionHeading level={1} size="lg" title="About Bird Count India" />
          <p className="mt-5 text-lg leading-relaxed">
            Bird Count India is a collaborative partnership of organisations and groups working to
            increase our collective knowledge of the distribution and population of Indian birds.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            We do this through bird counts: simple, repeatable events where anyone can watch birds
            for a while and share what they saw. Thousands of these lists, collected year after
            year, tell us where birds are, how many there are, and how that is changing.
          </p>
          <p className="mt-6">
            <Highlighter className="text-2xl">Real people. Real birds. Real impact.</Highlighter>
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-xs">
          <span aria-hidden className="absolute inset-[8%] rounded-full bg-mustard" />
          <KingfisherCharacter className="relative" />
          <HandNote className="absolute -bottom-12 left-0 text-xl" rotate={-8}>
            {'citizen science\nat its best'}
          </HandNote>
        </div>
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

      <section aria-labelledby="partners-title">
        <SectionHeading
          id="partners-title"
          title="Partners and collaborators"
          sparks
          className="mb-6"
        />
        {partners.isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <PartnerGrid partners={partners.data ?? []} />
        )}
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
    </div>
  );
}
