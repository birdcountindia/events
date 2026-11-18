/**
 * District boundaries for every state and UT, from districts_map.geojson.
 *
 * The source is `dists_sf` from maps.RData, written by convert.R: a 162 MB
 * GeoJSON in WGS84 longitude/latitude with 735 MultiPolygon districts, each
 * with "STATE.NAME", "DISTRICT.NAME" and "AREA" (km²). It is the district
 * list the national counts' outputs use (GBBC, EBD and WBD name exactly
 * these 735 districts).
 *
 * This writes one small TopoJSON file per state or UT,
 * src/assets/geo/districts/<state id>.topo.json (e.g. IN-KL.topo.json), with
 * objects.districts. Each district has
 *   id:   "<state id>:<slug of its name>", e.g. "IN-KL:thrissur"
 *   name: its name as in the source (whitespace tidied)
 * The map loads only the file of the state on screen.
 *
 * State names are matched as in stateBoundaries.mjs (the same aliases; Dadra
 * and Nagar Haveli and Daman and Diu share the merged UT's file). Each state
 * is simplified relative to its own size, so a small state keeps as much
 * detail on screen as a large one, and every district's area is checked
 * against the source's AREA.
 *
 * The state counts' outputs use eBird's district names, which differ from the
 * source for a few districts; DISTRICT_ALIASES lists them for the data build.
 *
 * Run: npm run boundaries   (only when the boundary files change)
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';
import { areaKm2, encodeTopology, key, polygonsOf, stateIdFor } from './stateBoundaries.mjs';

const SELF = import.meta.url.startsWith('file:') ? fileURLToPath(import.meta.url) : null;
const ROOT = SELF ? join(SELF, '..', '..', '..') : process.cwd();
export const DISTRICT_SOURCE = join(ROOT, 'reference-data', 'geo', 'districts_map.geojson');
export const DISTRICT_DIR = join(ROOT, 'src', 'assets', 'geo', 'districts');

/** Simplification tolerance as a share of the state's larger side. */
const DETAIL = 1 / 1500;
/** Largest allowed gap between a district's simplified and source area. */
const MAX_AREA_DIFF = 0.1;

/**
 * eBird district names (as in the state counts' outputs) that the boundary
 * file spells differently, by state id: eBird name → boundary-file name.
 * All are spellings of the same district. ("Raigad" is the boundary file's
 * spelling of Chhattisgarh's Raigarh.)
 */
export const DISTRICT_ALIASES = {
  'IN-CG': {
    Raigarh: 'Raigad',
    Korea: 'Koriya',
    Kanker: 'Uttar Bastar Kanker',
    Kabirdham: 'Kabeerdham',
    Dantewada: 'Dakshin Bastar Dantewada',
    Bemetara: 'Bametara',
  },
  'IN-OD': { Baleswar: 'Baleshwar', Jajpur: 'Jajapur', Angul: 'Anugul' },
  'IN-UK': { 'Pauri Garhwal': 'Garhwal', Haridwar: 'Hardwar' },
  'IN-WB': { 'Paschim Medinipur': 'Medinipur West' },
};

const tidy = (s) => String(s).replace(/\s+/g, ' ').trim();
const slug = (s) =>
  tidy(s)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** A district's map id from its state id and boundary-file name. */
export const districtId = (stateId, name) => `${stateId}:${slug(name)}`;

/**
 * name → map id for one state's districts, accepting eBird spellings too.
 * `names` are the district names in that state's boundary file.
 */
export function districtMatcher(stateId, names) {
  const byKey = new Map(names.map((n) => [key(n), districtId(stateId, n)]));
  const aliases = DISTRICT_ALIASES[stateId] ?? {};
  for (const [ebird, source] of Object.entries(aliases)) {
    const id = byKey.get(key(source));
    if (id) byKey.set(key(ebird), id);
  }
  return (name) => byKey.get(key(name)) ?? null;
}

/** Source GeoJSON → { stateId: topology } plus a report row per district. */
export function buildDistrictTopologies(source) {
  if (source?.type !== 'FeatureCollection' || !Array.isArray(source.features)) {
    throw new Error('Expected a GeoJSON FeatureCollection');
  }
  const unknown = new Set();
  const byState = new Map();
  for (const f of source.features) {
    const stateId = stateIdFor(f.properties?.['STATE.NAME']);
    if (!stateId) {
      unknown.add(String(f.properties?.['STATE.NAME']));
      continue;
    }
    const list = byState.get(stateId) ?? [];
    list.push(f);
    byState.set(stateId, list);
  }
  if (unknown.size) throw new Error(`States not in the state list: ${[...unknown].join(', ')}`);

  const topologies = {};
  const report = [];
  for (const [stateId, features] of byState) {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const f of features)
      for (const poly of polygonsOf(f.geometry))
        for (const ring of poly)
          for (const [x, y] of ring) {
            x0 = Math.min(x0, x);
            y0 = Math.min(y0, y);
            x1 = Math.max(x1, x);
            y1 = Math.max(y1, y);
          }
    const tolerance = Math.max(x1 - x0, y1 - y0) * DETAIL;
    const seen = new Map();
    const shapes = features.map((f) => {
      const name = tidy(f.properties['DISTRICT.NAME']);
      const id = districtId(stateId, name);
      if (seen.has(id)) throw new Error(`${stateId}: "${name}" and "${seen.get(id)}" share an id`);
      seen.set(id, name);
      return { polygons: polygonsOf(f.geometry), properties: { id, name }, tolerance };
    });
    shapes.sort((a, b) => a.properties.name.localeCompare(b.properties.name));
    const topology = encodeTopology('districts', shapes, {
      origin: [x0, y0],
      grid: tolerance / 2,
    });
    topologies[stateId] = topology;
    const sourceArea = new Map(
      features.map((f) => [districtId(stateId, f.properties['DISTRICT.NAME']), Number(f.properties.AREA) || 0]),
    );
    for (const f of feature(topology, topology.objects.districts).features) {
      const km2 = areaKm2(f);
      const src = sourceArea.get(f.properties.id);
      report.push({ stateId, ...f.properties, areaKm2: km2, areaDiff: src ? km2 / src - 1 : null });
    }
  }
  return { topologies, report };
}

function main() {
  const path = process.argv[2] ?? DISTRICT_SOURCE;
  if (!existsSync(path)) {
    throw new Error(`${path} not found. Run convert.R (it writes districts_map.geojson), or pass its path.`);
  }
  const { topologies, report } = buildDistrictTopologies(JSON.parse(readFileSync(path, 'utf8')));
  const bad = report.filter((r) => Math.abs(r.areaDiff ?? 0) > MAX_AREA_DIFF);
  if (bad.length) {
    throw new Error(
      `Simplified area off by over ${MAX_AREA_DIFF * 100}%: ` +
        bad.map((r) => `${r.name} (${(r.areaDiff * 100).toFixed(1)}%)`).join(', '),
    );
  }
  mkdirSync(DISTRICT_DIR, { recursive: true });
  for (const f of readdirSync(DISTRICT_DIR)) {
    if (f.endsWith('.topo.json')) rmSync(join(DISTRICT_DIR, f));
  }
  let total = 0;
  for (const [stateId, topology] of Object.entries(topologies).sort()) {
    const text = JSON.stringify(topology);
    total += text.length;
    writeFileSync(join(DISTRICT_DIR, `${stateId}.topo.json`), text + '\n');
    const n = topology.objects.districts.geometries.length;
    console.log(`${stateId.padEnd(6)} ${String(n).padStart(3)} districts  ${(text.length / 1024).toFixed(0).padStart(4)} KB`);
  }
  const worst = report.reduce((m, r) => (Math.abs(r.areaDiff ?? 0) > Math.abs(m.areaDiff ?? 0) ? r : m));
  console.log(
    `Wrote ${Object.keys(topologies).length} files, ${report.length} districts, ${(total / 1024).toFixed(0)} KB in all. ` +
      `Largest area change: ${worst.name} ${(worst.areaDiff * 100).toFixed(1)}%`,
  );
}

if (process.argv[1] && SELF && resolve(SELF).toLowerCase() === resolve(process.argv[1]).toLowerCase()) main();
