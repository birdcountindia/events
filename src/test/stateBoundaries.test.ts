import { describe, expect, it } from 'vitest';
import { geoArea } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import topo from '@/assets/geo/india-states.topo.json';
import { INDIA_STATES } from '@/api/reference/states';
import { buildStateTopology, stateIdFor } from '../../scripts/bci-data/stateBoundaries.mjs';

type Props = { id: string; name: string };
const topology = topo as unknown as Topology;
const states = feature(
  topology,
  topology.objects.states as GeometryCollection<Props>,
) as FeatureCollection<Geometry, Props>;

describe('state boundary file (from states_map.geojson)', () => {
  it('has one shape per state and UT, with the dashboard’s ids and names', () => {
    const shapes = states.features.map((f) => f.properties as Props & { partOf?: string });
    expect(new Set(shapes.map((s) => s.id)).size).toBe(shapes.length);
    for (const s of INDIA_STATES.filter((x) => x.id !== 'IN-DH')) {
      expect(shapes.find((x) => x.id === s.id)?.name, s.id).toBe(s.name);
    }
    // Dadra and Nagar Haveli and Daman and Diu: its three places, each its own shape.
    expect(shapes.filter((s) => s.partOf === 'IN-DH')).toEqual([
      { id: 'IN-DH:dadra-and-nagar-haveli', name: 'Dadra and Nagar Haveli', partOf: 'IN-DH' },
      { id: 'IN-DH:daman', name: 'Daman', partOf: 'IN-DH' },
      { id: 'IN-DH:diu', name: 'Diu', partOf: 'IN-DH' },
    ]);
    expect(shapes).toHaveLength(INDIA_STATES.length - 1 + 3);
  });

  it('winds every shape the way d3 expects (no shape covers the globe)', () => {
    for (const f of states.features) {
      const area = geoArea(f);
      expect(area, f.properties.name).toBeGreaterThan(0);
      expect(area, f.properties.name).toBeLessThan(0.01);
    }
  });
});

describe('matching states_map.geojson names to the dashboard', () => {
  it('matches names, including the ones spelt differently', () => {
    expect(stateIdFor('Kerala')).toBe('IN-KL');
    expect(stateIdFor('Andaman and Nicobar Islands')).toBe('IN-AN');
    expect(stateIdFor('Dadra and Nagar Haveli')).toBe('IN-DH');
    expect(stateIdFor('Daman and Diu')).toBe('IN-DH');
    expect(stateIdFor('Daman')).toBe('IN-DH');
    expect(stateIdFor('Diu')).toBe('IN-DH');
    expect(stateIdFor('Jammu & Kashmir')).toBe('IN-JK');
    expect(stateIdFor('Atlantis')).toBeNull();
  });

  it('refuses unknown names and missing states instead of guessing', () => {
    const square = (x: number, y: number) => ({
      type: 'Polygon',
      coordinates: [[[x, y], [x, y + 1], [x + 1, y + 1], [x + 1, y], [x, y]]],
    });
    const fc = (names: string[]) => ({
      type: 'FeatureCollection',
      features: names.map((n, i) => ({
        type: 'Feature',
        properties: { 'STATE.NAME': n, AREA: 1 },
        geometry: square(70 + i, 10),
      })),
    });
    expect(() => buildStateTopology(fc(['Kerala', 'Atlantis']))).toThrow(/Atlantis/);
    expect(() => buildStateTopology(fc(['Kerala']))).toThrow(/No boundary for/);
    expect(() => buildStateTopology({ type: 'Feature' })).toThrow(/FeatureCollection/);
  });
});
