import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import EventDetailPage from './EventDetailPage';

const open = (slug: string) =>
  renderWithProviders(<EventDetailPage />, { route: `/events/${slug}`, path: '/events/:slug' });

// The page is lazy-loaded; allow for a busy test run.
const WAIT = { timeout: 5000 };
const heading = (name: RegExp) => screen.findByRole('heading', { name }, WAIT);

/** Event pages, rendered from the pipeline outputs in public/data/bci. */
// Each test renders a whole event page from the real data (maps, charts), which
// can take over 5 s when the full suite runs in parallel.
describe('EventDetailPage layout variants', { timeout: 15_000 }, () => {
  it('national-state-map: map section and trends', async () => {
    open('gbbc-2026');
    expect(await heading(/great backyard bird count 2026/i)).toBeInTheDocument();
    expect(document.querySelector('[data-layout="national-state-map"]')).not.toBeNull();
    expect(await heading(/where did people bird/i)).toBeInTheDocument();
    expect(await heading(/^ebirding over the years/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /participating countries/i }),
    ).not.toBeInTheDocument();
  });

  it('multi-country: participating countries with their real figures', async () => {
    open('himalayan-bird-count-2026');
    expect(await heading(/participating countries/i)).toBeInTheDocument();
    const bhutan = await screen.findByRole('link', { name: /bhutan.*checklists/i }, WAIT);
    // HBC_2026_regions.json "Stats (countries)": 107 checklists, 303 species, 12 of 20 states.
    expect(bhutan).toHaveTextContent('107');
    expect(bhutan).toHaveTextContent('303');
    expect(bhutan).toHaveTextContent('12 of 20 states/provinces');
    expect(screen.getByRole('link', { name: /ebirding over the years/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^species$/i })).toBeInTheDocument();
  });

  it('state-district-map: Districts stat and data/report buttons', async () => {
    open('onam-bird-count-2026');
    expect(await heading(/onam bird count 2026/i)).toBeInTheDocument();
    expect(document.querySelector('[data-layout="state-district-map"]')).not.toBeNull();
    expect((await screen.findAllByText('Districts', {}, WAIT)).length).toBeGreaterThan(0);
    expect(await screen.findByRole('link', { name: /birding data/i }, WAIT)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^reports/i })).toBeInTheDocument();
  });

  it('parent-with-subevents: both Bihu counts in date order, no invented combined results', async () => {
    open('bihu-bird-count-2026');
    expect(await heading(/select a sub-event/i)).toBeInTheDocument();
    const magh = await screen.findByRole('link', { name: /magh bihu bird count/i }, WAIT);
    const bohag = screen.getByRole('link', { name: /bohag bihu bird count/i });
    expect(magh).toHaveAttribute('href', '/events/magh-bihu-bird-count-2026');
    expect(bohag).toHaveAttribute('href', '/events/bohag-bihu-bird-count-2026');
    expect(magh.compareDocumentPosition(bohag) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole('link', { name: /cumulative results/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /the count at a glance/i }),
    ).not.toBeInTheDocument();
  });

  it('shows breadcrumbs Home / Events / <short name>', async () => {
    open('onam-bird-count-2026');
    const nav = await screen.findByRole('navigation', { name: /breadcrumb/i }, WAIT);
    expect(nav).toHaveTextContent(/Home\s*\/\s*Events\s*\/\s*OBC 2026/);
  });

  it('renders a friendly not-found page for unknown slugs', async () => {
    open('no-such-count');
    expect(await heading(/couldn’t find that event/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse events/i })).toBeInTheDocument();
  });

  it('shows the real day-by-day figures for a multi-day count', async () => {
    open('onam-bird-count-2026');
    const section = (await heading(/day by day/i)).closest('section')!;
    // OBC_2026_stats.json "Participation (overall)", DAY1: 107 observers, 321 checklists, 186 species.
    expect(section).toHaveTextContent(/Day 1\s*21 August 2026\s*107\s*321\s*186/);
    expect(document.body.textContent).not.toMatch(/NaN|undefined/);
  });
});
