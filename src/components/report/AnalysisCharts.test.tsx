import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { SpeciesTrend, YearPoint } from '@/api/types';

const trend: SpeciesTrend = {
  years: [2024, 2025, 2026],
  species: [
    { name: 'Red-vented Bulbul', freq: [37.2, 38.4, 38.7] },
    { name: 'Common Myna', freq: [37.5, 36.4, 36.4] },
    { name: 'House Crow', freq: [31, 30.1, 29.4] },
    { name: 'Rock Pigeon', freq: [2.1, 1.6, 1.5] },
  ],
};

vi.mock('@/hooks/queries', () => ({
  useSpeciesTrend: (_slug: string, enabled: boolean) => ({
    data: enabled ? trend : undefined,
    isError: false,
  }),
}));
// Recharts draws nothing in jsdom; a stub lists what each chart was given.
vi.mock('@/components/charts/MultiLineChart', () => ({
  MultiLineChart: ({
    title,
    series,
    rows,
  }: {
    title: string;
    series: { key: string; label: string }[];
    rows: Record<string, number | null>[];
  }) => (
    <div data-testid="chart" data-title={title}>
      {series.map((s) => `${s.label}=${rows.map((r) => r[s.key] ?? '–').join(',')}`).join(' | ')}
    </div>
  ),
}));

const { AnalysisCharts } = await import('./AnalysisCharts');
const { PIPELINE_SPECIES } = await import('@/lib/speciesTrend');

const history: YearPoint[] = [
  {
    year: 2025,
    eBirders: 6700,
    checklists: 64656,
    uniqueChecklists: 41451,
    species: 1080,
    districts: 545,
    personHours: 32500,
  },
  {
    year: 2026,
    eBirders: 7528,
    checklists: 62038,
    uniqueChecklists: 39176,
    species: 1092,
    districts: 566,
    personHours: 34224,
  },
];

describe('AnalysisCharts', () => {
  it('draws the five charts from the yearly figures', async () => {
    render(<AnalysisCharts slug="gbbc-2026" history={history} year={2026} hasSpeciesTrend />);
    const charts = await screen.findAllByTestId('chart');
    expect(charts.map((c) => c.dataset.title)).toEqual([
      'Reporting frequency per year (%)',
      'Effort over the years',
      'Participation over the years',
      'Species over the years',
      'Geographic spread over the years',
    ]);
    expect(charts[1]!.textContent).toBe(
      'Unique checklists=41451,39176 | Total checklists=64656,62038 | Person-hours=32500,34224',
    );
  });

  it('starts with the pipeline’s three species, and lets visitors add and remove others', async () => {
    render(<AnalysisCharts slug="gbbc-2026" history={history} year={2026} hasSpeciesTrend />);
    const species = () => screen.getAllByTestId('chart')[0]!.textContent;
    expect(await screen.findAllByRole('button', { name: /^Remove / })).toHaveLength(3);
    expect(species()).toBe(
      PIPELINE_SPECIES.map(
        (n) => `${n}=${trend.species.find((s) => s.name === n)!.freq.join(',')}`,
      ).join(' | '),
    );

    fireEvent.change(screen.getByLabelText('Add a species'), { target: { value: 'house crow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(species()).toContain('House Crow=31,30.1,29.4');

    fireEvent.change(screen.getByLabelText('Add a species'), { target: { value: 'Dodo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('status').textContent).toContain('isn’t in this count’s species list');

    fireEvent.click(screen.getByRole('button', { name: 'Remove Rock Pigeon' }));
    expect(species()).not.toContain('Rock Pigeon');
  });

  it('shows nothing for counts without the pipeline’s yearly analysis', () => {
    const { container } = render(
      <AnalysisCharts slug="onam-bird-count-2026" history={history} year={2026} />,
    );
    expect(container.textContent).toBe('');
  });
});
