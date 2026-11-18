import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { RegionStat } from '@/api/types';
import type { Bucket } from '@/lib/buckets';
import { ChoroplethMap } from './ChoroplethMap';
import type { GeoLayer } from './geoData';

const square = (x: number) => `M${x},0h10v10h-10z`;
const layer: GeoLayer = {
  width: 100,
  height: 20,
  shapes: [
    { id: 'IN-GJ', name: 'Gujarat', d: square(0), centroid: [5, 5] },
    {
      id: 'IN-DH:dadra-and-nagar-haveli',
      name: 'Dadra and Nagar Haveli',
      d: square(20),
      centroid: [25, 5],
    },
    { id: 'IN-DH:daman', name: 'Daman', d: square(40), centroid: [45, 5] },
    { id: 'IN-DH:diu', name: 'Diu', d: square(60), centroid: [65, 5] },
  ],
};
const stat = (id: string, name: string, checklists: number): RegionStat => ({
  id,
  name,
  checklists,
  species: checklists * 2,
  eBirders: checklists,
});
const regions: RegionStat[] = [
  stat('IN-GJ', 'Gujarat', 500),
  stat('IN-DH:dadra-and-nagar-haveli', 'Dadra and Nagar Haveli', 1),
  {
    ...stat('x-daman-and-diu', 'Daman and Diu', 21),
    parts: [stat('IN-DH:daman', 'Daman', 1), stat('IN-DH:diu', 'Diu', 20)],
  },
];
const buckets: Bucket[] = [
  { index: 0, min: 1, max: 10, label: '1–10' },
  { index: 1, min: 11, max: null, label: '11+' },
];

function renderMap(selectedId: string | null = null, onSelect = vi.fn()) {
  render(
    <ChoroplethMap
      layer={layer}
      regions={regions}
      metric="checklists"
      buckets={buckets}
      label="Map"
      selectedId={selectedId}
      onSelect={onSelect}
    />,
  );
  return onSelect;
}

const shape = (id: string) => document.querySelector(`[data-region="${id}"]`)!;

describe('ChoroplethMap: places drawn separately within a region', () => {
  it('gives Daman and Diu their own figures', () => {
    renderMap();
    expect(shape('IN-DH:daman').getAttribute('aria-label')).toBe('Daman: 1 checklists');
    expect(shape('IN-DH:diu').getAttribute('aria-label')).toBe('Diu: 20 checklists');
    expect(shape('IN-DH:dadra-and-nagar-haveli').getAttribute('aria-label')).toBe(
      'Dadra and Nagar Haveli: 1 checklists',
    );
  });

  it('shows the place’s figures on hover, and what it is part of', () => {
    renderMap();
    fireEvent.pointerMove(shape('IN-DH:diu'), { clientX: 65, clientY: 5 });
    const tip = document.querySelector('[id$="-tip"]')!;
    expect(tip.textContent).toContain('Diu');
    expect(tip.textContent).toContain('Part of Daman and Diu');
    expect(tip.textContent).toContain('20');
    fireEvent.pointerMove(shape('IN-GJ'), { clientX: 5, clientY: 5 });
    expect(document.querySelector('[id$="-tip"]')!.textContent).not.toContain('Part of');
  });

  it('selects the region the place belongs to, and outlines all its places', () => {
    const onSelect = renderMap();
    fireEvent.click(shape('IN-DH:daman'));
    expect(onSelect).toHaveBeenCalledWith('x-daman-and-diu');
    fireEvent.click(shape('IN-DH:dadra-and-nagar-haveli'));
    expect(onSelect).toHaveBeenLastCalledWith('IN-DH:dadra-and-nagar-haveli');
  });

  it('marks both Daman and Diu as selected when Daman and Diu is selected', () => {
    renderMap('x-daman-and-diu');
    expect(shape('IN-DH:daman').getAttribute('aria-pressed')).toBe('true');
    expect(shape('IN-DH:diu').getAttribute('aria-pressed')).toBe('true');
    expect(shape('IN-GJ').getAttribute('aria-pressed')).toBe('false');
    expect(screen.getAllByRole('button').filter((b) => b.tabIndex === 0)).toHaveLength(1);
  });
});

describe('ChoroplethMap: tiny places', () => {
  it('outlines a tiny place in its own colour with a rim, so it can be seen', () => {
    const tinyLayer: GeoLayer = {
      width: 100,
      height: 20,
      shapes: [
        { id: 'IN-KL', name: 'Kerala', d: square(0), centroid: [5, 5] },
        {
          id: 'IN-LD',
          name: 'Lakshadweep',
          d: 'M50,5h0.2v0.2h-0.2z',
          centroid: [50, 5],
          tiny: true,
        },
      ],
    };
    render(
      <ChoroplethMap
        layer={tinyLayer}
        regions={[stat('IN-KL', 'Kerala', 500), stat('IN-LD', 'Lakshadweep', 5)]}
        metric="checklists"
        buckets={buckets}
        label="Map"
      />,
    );
    const ld = shape('IN-LD');
    expect(ld.getAttribute('stroke')).toBe(ld.getAttribute('fill'));
    expect(Number(ld.getAttribute('stroke-width'))).toBeGreaterThan(2);
    expect(ld.previousElementSibling?.getAttribute('aria-hidden')).toBe('true');
    expect(shape('IN-KL').getAttribute('stroke')).toBe('var(--map-stroke)');
    expect(ld.getAttribute('aria-label')).toBe('Lakshadweep: 5 checklists');
  });
});
