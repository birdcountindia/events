import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BCIEvent } from '@/api/types';
import { MOCK_EVENTS } from '@/mocks/events';
import { withStatus } from '@/lib/status';
import { renderWithProviders } from '@/test/render';
import { EventCard } from './EventCard';

const TODAY = '2026-10-01';
const card = (slug: string, patch: Partial<BCIEvent> = {}) => {
  const base = MOCK_EVENTS.find((e) => e.slug === slug);
  if (!base) throw new Error(slug);
  const [event] = withStatus([{ ...base, ...patch }], TODAY);
  return renderWithProviders(<EventCard event={event!} />);
};

describe('EventCard', () => {
  it('shows an ongoing event with stats and a results CTA', () => {
    card('bihu-bird-count-2026');
    expect(screen.getByText('Ongoing')).toBeInTheDocument();
    expect(screen.getByText('3,974')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view results/i })).toHaveAttribute(
      'href',
      '/events/bihu-bird-count-2026/results',
    );
  });

  it('shows a countdown instead of N/A for an upcoming event without data', () => {
    card('wild-bird-day-2026');
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
    expect(screen.getByText('Starts in 9 days')).toBeInTheDocument();
    expect(screen.queryByText('N/A')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /learn more/i })).toHaveAttribute(
      'href',
      '/events/wild-bird-day-2026',
    );
  });

  it('labels a completed final event "View report"', () => {
    card('gbbc-2026');
    expect(screen.getByText('Past')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view report/i })).toBeInTheDocument();
  });

  it('renders missing and pending stats without NaN', () => {
    card('rajo-bird-count-2026');
    expect(screen.getAllByText('Pending')).toHaveLength(3);
    expect(document.body.textContent).not.toMatch(/NaN|undefined/);
  });

  it('uses Indian digit grouping', () => {
    card('gbbc-2026');
    expect(screen.getByText('63,418')).toBeInTheDocument();
    card('india-bird-count-2025', {
      stats: [{ key: 'checklists', label: 'Checklists', value: 148932 }],
    });
    expect(screen.getByText('1,48,932')).toBeInTheDocument();
  });

  it('uses the short name for very long event names', () => {
    card('all-women-nature-walks-2026');
    expect(
      screen.getByRole('heading', { name: 'All Women Nature Walks 2026' }),
    ).toBeInTheDocument();
  });

  it('describes dates in full for screen readers', () => {
    card('karnataka-rajyotsava-bird-count-2026');
    expect(screen.getAllByText(/30 October – 2 November 2026/).length).toBeGreaterThan(0);
  });
});
