/**
 * India state and UT boundaries for the map, from states_map.geojson.
 *
 * The source (written by convert.R from maps.RData `states_sf`) is a 170 MB
 * GeoJSON in WGS84 longitude/latitude: 38 features, each with "STATE.NAME" and
 * "AREA" (km²), about 4.2 million points. It is far too large to send to
 * browsers, so this script turns it into the small TopoJSON file the map
 * already loads (src/assets/geo/india-states.topo.json, objects.states, each
 * shape with `id` and `name`).
 *
 * - Identifier: each feature's STATE.NAME is matched to the dashboard's state
 *   list (src/api/reference/states.ts), which gives the ISO-style `id`
 *   ("IN-KL") the event data uses. Display names are taken from that list too,
 *   because the data build matches eBird state names against them.
 * - Dadra and Nagar Haveli and Daman and Diu (one UT since 2020, IN-DH) is
 *   drawn as its three separate places, because the outputs give figures for
 *   each: convert.R writes "Dadra and Nagar Haveli", "Daman" and "Diu" as
 *   their own features, and each becomes its own shape, with an id like a
 *   district's ("IN-DH:daman"). The UT itself is not a single shape.
 * - A name the list doesn't know, or a state left without a boundary, stops
 *   the script, so nothing is silently dropped or mis-joined.
 * - Neighbouring states in the source do not share exact border points (they
 *   sit within ~10 m of each other), so each outline is simplified on its
 *   own, with a tolerance well under a pixel at the sizes the map is drawn.
 * - Rings are wound the way d3-geo expects, and every state's area is checked
 *   against the source's AREA field.
 *
 * Run: npm run boundaries   (only when the boundary file changes)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoArea } from 'd3-geo';
import { feature } from 'topojson-client';
import { INDIA_STATES } from '../../src/api/reference/states.ts';

// import.meta.url isn't a file: URL under the test runner (jsdom).
const SELF = import.meta.url.startsWith('file:') ? fileURLToPath(import.meta.url) : null;
const ROOT = SELF ? join(SELF, '..', '..', '..') : process.cwd();
export const SOURCE = join(ROOT, 'reference-data', 'geo', 'states_map.geojson');
const OUT = join(ROOT, 'src', 'assets', 'geo', 'india-states.topo.json');

/** The source's name field. */
const NAME_FIELD = 'STATE.NAME';
/** Simplification tolerance and output grid, in degrees (~0.02 px at 600 px wide). */
const TOLERANCE = 0.01;
const GRID = 0.001;
/** Tiny UTs (islands, enclaves) keep finer detail, so their islets don't vanish. */
const SMALL_KM2 = 1000;
const SMALL_TOLERANCE = 0.001;
const EARTH_RADIUS_KM = 6371.0088;

export const key = (s) =>
  String(s)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');

/** Source names that differ from the dashboard's list. */
const ALIASES = {
  [key('Andaman and Nicobar Islands')]: 'IN-AN',
  // Merged into one UT in January 2020.
  [key('Dadra and Nagar Haveli')]: 'IN-DH',
  [key('Daman and Diu')]: 'IN-DH',
  [key('Daman')]: 'IN-DH',
  [key('Diu')]: 'IN-DH',
};

/** States and UTs drawn as their separate places (one shape per source feature). */
export const DRAWN_AS_PARTS = new Set(['IN-DH']);

const BY_NAME = new Map(INDIA_STATES.map((s) => [key(s.name), s.id]));

/** The dashboard id for a source name, or null. */
export function stateIdFor(name) {
  return ALIASES[key(name)] ?? BY_NAME.get(key(name)) ?? null;
}

const tidy = (s) => String(s).replace(/\s+/g, ' ').trim();
const slug = (s) =>
  tidy(s)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** A district's (or a UT part's) map id: "<state id>:<name slug>", e.g. "IN-KL:thrissur". */
export const districtId = (stateId, name) => `${stateId}:${slug(name)}`;
export { tidy };

/** Douglas–Peucker on an open polyline (iterative; keeps both ends). */
function simplifyLine(points, tolerance) {
  const n = points.length;
  if (n < 3) return points.slice();
  const keep = new Uint8Array(n);
  keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  const t2 = tolerance * tolerance;
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    let max = -1;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i];
      let d2;
      if (len2 === 0) d2 = (px - ax) ** 2 + (py - ay) ** 2;
      else {
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
        d2 = (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2;
      }
      if (d2 > max) {
        max = d2;
        at = i;
      }
    }
    if (max > t2) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** Planar signed area (positive = counter-clockwise with y up). */
function signedArea(ring) {
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    s += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  }
  return s / 2;
}

/**
 * A closed ring simplified and snapped to the grid, as integer grid points
 * (closed), or null if it shrinks below a triangle. Split at the point
 * farthest from the start so a small island keeps its shape.
 */
function simplifyRing(ring, tolerance, origin, GRID) {
  const open = ring.slice(0, -1);
  if (open.length < 3) return null;
  const [sx, sy] = open[0];
  let far = 1;
  let best = -1;
  open.forEach(([x, y], i) => {
    const d = (x - sx) ** 2 + (y - sy) ** 2;
    if (d > best) {
      best = d;
      far = i;
    }
  });
  const half1 = simplifyLine(open.slice(0, far + 1), tolerance);
  const half2 = simplifyLine([...open.slice(far), open[0]], tolerance);
  const pts = [...half1, ...half2.slice(1)];
  const grid = [];
  for (const [x, y] of pts) {
    const q = [Math.round((x - origin[0]) / GRID), Math.round((y - origin[1]) / GRID)];
    const last = grid[grid.length - 1];
    if (!last || last[0] !== q[0] || last[1] !== q[1]) grid.push(q);
  }
  // `pts` ends where it started; make sure the grid ring does too.
  const [f, l] = [grid[0], grid[grid.length - 1]];
  if (f[0] !== l[0] || f[1] !== l[1]) grid.push([...f]);
  return new Set(grid.slice(0, -1).map(String)).size >= 3 ? grid : null;
}

/** Polygons of a GeoJSON geometry. */
export const polygonsOf = (g) =>
  !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];

/** Area of a GeoJSON feature in km², refusing shapes wound inside out. */
export function areaKm2(f) {
  const sr = geoArea(f);
  if (!(sr > 0 && sr < 2 * Math.PI)) throw new Error(`${f.properties?.name}: bad winding`);
  return sr * EARTH_RADIUS_KM ** 2;
}

/**
 * Shapes → a TopoJSON topology with one object (`objectName`). Each shape is
 * { polygons (GeoJSON polygon coordinates), properties, tolerance }. Rings
 * are simplified, snapped to a `grid`-degree lattice anchored at `origin`
 * ([minLon, minLat]), wound for d3-geo and delta-encoded. A shape that
 * simplifies to nothing is an error.
 */
export function encodeTopology(objectName, shapes, { origin: [x0, y0], grid }) {
  const origin = [Math.floor(x0 / grid) * grid, Math.floor(y0 / grid) * grid];
  const arcs = [];
  const geometries = [];
  for (const shape of shapes) {
    const polygons = [];
    for (const poly of shape.polygons) {
      const rings = [];
      for (const [i, ring] of poly.entries()) {
        const r = simplifyRing(ring, shape.tolerance, origin, grid);
        // A polygon whose outer ring vanished is a speck: drop it whole.
        if (!r && i === 0) break;
        if (!r) continue;
        // d3-geo: outer rings clockwise, holes anticlockwise (y up).
        const clockwise = signedArea(r) < 0;
        if ((i === 0) !== clockwise) r.reverse();
        rings.push(r);
      }
      if (rings.length) polygons.push(rings);
    }
    if (!polygons.length) throw new Error(`${shape.properties.name} vanished when simplified`);
    const arcIndexes = polygons.map((rings) =>
      rings.map((r) => {
        // Delta-encoded, as TopoJSON expects with a transform.
        arcs.push(r.map(([x, y], i) => (i ? [x - r[i - 1][0], y - r[i - 1][1]] : [x, y])));
        return [arcs.length - 1];
      }),
    );
    geometries.push({
      type: polygons.length === 1 ? 'Polygon' : 'MultiPolygon',
      arcs: polygons.length === 1 ? arcIndexes[0] : arcIndexes,
      properties: shape.properties,
    });
  }
  return {
    type: 'Topology',
    transform: { scale: [grid, grid], translate: origin },
    objects: { [objectName]: { type: 'GeometryCollection', geometries } },
    arcs,
  };
}

/**
 * Source GeoJSON → TopoJSON topology with objects.states. Returns the
 * topology and a report (one row per state).
 */
export function buildStateTopology(source, { tolerance = TOLERANCE } = {}) {
  if (source?.type !== 'FeatureCollection' || !Array.isArray(source.features)) {
    throw new Error('Expected a GeoJSON FeatureCollection');
  }
  const unknown = [];
  const groups = new Map();
  let x0 = Infinity;
  let y0 = Infinity;
  for (const f of source.features) {
    const name = f.properties?.[NAME_FIELD];
    const id = stateIdFor(name);
    if (!id) {
      unknown.push(String(name));
      continue;
    }
    // One shape per state, or per source feature for a state drawn as its parts.
    const part = DRAWN_AS_PARTS.has(id);
    const shapeId = part ? districtId(id, name) : id;
    const g = groups.get(shapeId) ?? {
      stateId: id,
      properties: part
        ? { id: shapeId, name: tidy(name), partOf: id }
        : { id, name: INDIA_STATES.find((s) => s.id === id).name },
      polygons: [],
      sourceNames: [],
      sourceArea: 0,
    };
    for (const poly of polygonsOf(f.geometry)) {
      g.polygons.push(poly);
      for (const ring of poly) for (const [x, y] of ring) (x0 = Math.min(x0, x)), (y0 = Math.min(y0, y));
    }
    g.sourceNames.push(name);
    g.sourceArea += Number(f.properties?.AREA) || 0;
    groups.set(shapeId, g);
  }
  if (unknown.length) throw new Error(`Names not in the state list: ${unknown.join(', ')}`);
  const drawn = new Set([...groups.values()].filter((g) => g.polygons.length).map((g) => g.stateId));
  const missing = INDIA_STATES.filter((s) => !drawn.has(s.id)).map((s) => s.name);
  if (missing.length) throw new Error(`No boundary for: ${missing.join(', ')}`);

  const order = new Map(INDIA_STATES.map((s, i) => [s.id, i]));
  const shapes = [...groups.values()].sort(
    (a, b) =>
      order.get(a.stateId) - order.get(b.stateId) ||
      a.properties.name.localeCompare(b.properties.name),
  );
  const topology = encodeTopology(
    'states',
    shapes.map((g) => ({
      polygons: g.polygons,
      properties: g.properties,
      tolerance: g.sourceArea < SMALL_KM2 ? Math.min(tolerance, SMALL_TOLERANCE) : tolerance,
    })),
    { origin: [x0, y0], grid: GRID },
  );

  // Checks: every shape is a sane size and close to the source's own area.
  const report = [];
  for (const f of feature(topology, topology.objects.states).features) {
    const km2 = areaKm2(f);
    const g = groups.get(f.properties.id);
    report.push({
      id: f.properties.id,
      name: f.properties.name,
      sourceNames: g.sourceNames,
      areaKm2: Math.round(km2),
      sourceAreaKm2: Math.round(g.sourceArea),
      areaDiff: g.sourceArea ? km2 / g.sourceArea - 1 : null,
    });
  }
  return { topology, report };
}

function main() {
  const path = process.argv[2] ?? SOURCE;
  if (!existsSync(path)) {
    throw new Error(`${path} not found. Put states_map.geojson there, or pass its path.`);
  }
  const source = JSON.parse(readFileSync(path, 'utf8'));
  const { topology, report } = buildStateTopology(source);
  for (const r of report) {
    const diff = r.areaDiff == null ? '' : `${(r.areaDiff * 100).toFixed(1)}%`;
    console.log(
      `${r.id.padEnd(6)} ${r.name.padEnd(42)} ${String(r.areaKm2).padStart(7)} km² (source ${r.sourceAreaKm2}, ${diff})` +
        (r.sourceNames.length > 1 || r.sourceNames[0] !== r.name ? `  ← ${r.sourceNames.join(' + ')}` : ''),
    );
  }
  const worst = report.reduce((m, r) => Math.max(m, Math.abs(r.areaDiff ?? 0)), 0);
  if (worst > 0.05) throw new Error(`Area off by ${(worst * 100).toFixed(1)}% somewhere: check the source`);
  const text = JSON.stringify(topology);
  writeFileSync(OUT, text + '\n');
  const points = topology.arcs.reduce((n, a) => n + a.length, 0);
  console.log(`Wrote ${OUT}: ${report.length} shapes, ${points} points, ${(text.length / 1024).toFixed(0)} KB`);
}

if (process.argv[1] && SELF && resolve(SELF).toLowerCase() === resolve(process.argv[1]).toLowerCase()) main();
