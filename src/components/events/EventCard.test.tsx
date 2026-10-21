import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BCIEvent } from '@/api/types';
import { withStatus } from '@/lib/status';
import { renderWithProviders } from '@/test/render';
import { outputEvent } from '@/test/outputsData';
import { EventCard } from './EventCard';

const TODAY = '2026-10-01';
const card = (slug: string, patch: Partial<BCIEvent> = {}, today = TODAY) => {
  const [event] = withStatus([{ ...outputEvent(slug), ...patch }], today);
  return renderWithProviders(<EventCard event={event!} />);
};

describe('EventCard (on the pipeline outputs)', () => {
  it('labels a completed event with final results "View report"', () => {
    card('gbbc-2026');
    expect(screen.getByText('Past')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view report/i })).toHaveAttribute(
      'href',
      '/events/gbbc-2026/results',
    );
  });

  it('shows the real headline figures with Indian digit grouping', () => {
    card('gbbc-2026');
    expect(screen.getByText('7,518')).toBeInTheDocument();
    expect(screen.getByText('62,013')).toBeInTheDocument();
    expect(screen.getByText('1,082')).toBeInTheDocument();
  });

  it('shows the figures even before the dates come round (no countdown over real data)', () => {
    card('wild-bird-day-2025', {}, '2025-10-02');
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
    expect(screen.getByText('1,634')).toBeInTheDocument();
  });

  it('renders a missing figure as unavailable, never as 0 or NaN', () => {
    card('onam-bird-count-2026', {
      stats: [{ key: 'checklists', label: 'Checklists', value: null }],
    });
    expect(screen.queryByText('0')).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/NaN|undefined/);
  });

  it('shows a genuine zero as 0', () => {
    card('onam-bird-count-2026', {
      stats: [{ key: 'checklists', label: 'Checklists', value: 0 }],
    });
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('describes dates in full', () => {
    card('onam-bird-count-2026');
    expect(screen.getAllByText(/21–24 August 2026/).length).toBeGreaterThan(0);
  });
});
