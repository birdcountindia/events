import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import EventDetailPage from './EventDetailPage';

const open = (slug: string) =>
  renderWithProviders(<EventDetailPage />, { route: `/events/${slug}`, path: '/events/:slug' });

// The page is lazy-loaded behind simulated network latency; allow for a busy test run.
const WAIT = { timeout: 5000 };
const heading = (name: RegExp) => screen.findByRole('heading', { name }, WAIT);

describe('EventDetailPage layout variants', () => {
  it('national-state-map: map section and trends', async () => {
    open('gbbc-2026');
    expect(await heading(/great backyard bird count 2026/i)).toBeInTheDocument();
    expect(document.querySelector('[data-layout="national-state-map"]')).not.toBeNull();
    expect(await heading(/where did people bird/i)).toBeInTheDocument();
    expect(await heading(/^trends/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /participating countries/i }),
    ).not.toBeInTheDocument();
  });

  it('multi-country: participating countries and the two links', async () => {
    open('himalayan-bird-count-2026');
    expect(await heading(/participating countries/i)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /bhutan/i }, WAIT)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /results \/ trends/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /species \/ gallery/i })).toBeInTheDocument();
  });

  it('state-district-map: Districts stat and data/report buttons', async () => {
    open('onam-bird-count-2026');
    expect(await heading(/onam bird count 2026/i)).toBeInTheDocument();
    expect(document.querySelector('[data-layout="state-district-map"]')).not.toBeNull();
    expect(screen.getAllByText('Districts').length).toBeGreaterThan(0);
    expect(screen.queryByText('Participants')).not.toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /birding data/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^reports/i })).toBeInTheDocument();
  });

  it('parent-with-subevents: sub-event list and cumulative card', async () => {
    open('bihu-bird-count-2026');
    expect(await heading(/select a sub-event/i)).toBeInTheDocument();
    for (const name of [/bhogali bihu/i, /rongali bihu/i, /kati bihu/i]) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: /cumulative results/i })).toHaveAttribute(
      'href',
      '/events/bihu-bird-count-2026/results',
    );
  });

  it('shows breadcrumbs Home / Events / <name>', async () => {
    open('onam-bird-count-2026');
    const nav = await screen.findByRole('navigation', { name: /breadcrumb/i });
    expect(nav).toHaveTextContent(/Home\s*\/\s*Events\s*\/\s*Onam Bird Count 2026/);
  });

  it('renders a friendly not-found page for unknown slugs', async () => {
    open('no-such-count');
    expect(await heading(/couldn’t find that event/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse events/i })).toBeInTheDocument();
  });

  it('handles upcoming events without data gracefully', async () => {
    open('kati-bihu-2026');
    expect(await screen.findByText('Starts in 16 days')).toBeInTheDocument();
    expect(await screen.findByText(/no district data yet/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/NaN|undefined/);
  });
});
