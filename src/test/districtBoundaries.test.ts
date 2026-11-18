import { describe, expect, it } from 'vitest';
import { geoArea } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import { INDIA_STATES } from '@/api/reference/states';
import {
  DISTRICT_ALIASES,
  districtId,
  districtMatcher,
} from '../../scripts/bci-data/districtBoundaries.mjs';

type Props = { id: string; name: string };
const files = import.meta.glob<Topology>('../assets/geo/districts/*.topo.json', {
  eager: true,
  import: 'default',
});
const layers = Object.fromEntries(
  Object.entries(files).map(([path, topo]) => [
    path.split('/').pop()!.replace('.topo.json', ''),
    feature(topo, topo.objects.districts as GeometryCollection<Props>) as FeatureCollection<
      Geometry,
      Props
    >,
  ]),
);

// Node APIs, typed loosely: this file is compiled with the browser tsconfig.
const fs = (await import('node:fs' as string)) as {
  readdirSync: (dir: string) => string[];
  readFileSync: (file: string, encoding: 'utf8') => string;
};
const cwd = (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
const data = `${cwd}/public/data/bci`;
const events = JSON.parse(fs.readFileSync(`${data}/events.json`, 'utf8')) as {
  slug: string;
  scope: { stateCode?: string };
}[];

describe('district boundary files (from districts_map.geojson)', () => {
  it('has one file per state and UT, 735 districts in all, each id unique', () => {
    expect(Object.keys(layers).sort()).toEqual(INDIA_STATES.map((s) => s.id).sort());
    const all = Object.values(layers).flatMap((fc) => fc.features.map((f) => f.properties.id));
    expect(all).toHaveLength(735);
    expect(new Set(all).size).toBe(all.length);
  });

  it('draws every district the right way round, with tidy names', () => {
    for (const [state, fc] of Object.entries(layers)) {
      for (const f of fc.features) {
        const area = geoArea(f);
        expect(area, `${state} ${f.properties.name}`).toBeGreaterThan(0);
        expect(area, `${state} ${f.properties.name}`).toBeLessThan(0.01);
        expect(f.properties.name).toBe(f.properties.name.trim());
        expect(f.properties.id).toBe(districtId(state, f.properties.name));
      }
    }
  });

  it('puts every district of every state count on its state’s map', () => {
    let checked = 0;
    for (const e of events) {
      const state = e.scope.stateCode;
      if (!state) continue;
      if (!fs.readdirSync(`${data}/results`).includes(`${e.slug}.json`)) continue;
      const results = JSON.parse(fs.readFileSync(`${data}/results/${e.slug}.json`, 'utf8')) as {
        regions?: { id: string; name: string }[];
      };
      const ids = new Set(layers[state]!.features.map((f) => f.properties.id));
      for (const r of results.regions ?? []) {
        expect(ids.has(r.id), `${e.slug}: ${r.name} (${r.id})`).toBe(true);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(200);
  });
});

describe('district name matching', () => {
  it('accepts eBird spellings that the boundary file spells differently', () => {
    const names = layers['IN-OD']!.features.map((f) => f.properties.name);
    const match = districtMatcher('IN-OD', names);
    expect(match('Angul')).toBe('IN-OD:anugul');
    expect(match('Anugul')).toBe('IN-OD:anugul');
    expect(match('Khordha')).toBe('IN-OD:khordha');
    expect(match('Atlantis')).toBeNull();
  });

  it('only lists aliases whose boundary-file name exists', () => {
    for (const [state, aliases] of Object.entries(DISTRICT_ALIASES)) {
      const names = new Set(layers[state]!.features.map((f) => f.properties.name));
      for (const source of Object.values(aliases)) expect(names, `${state} ${source}`).toContain(source);
    }
  });
});
