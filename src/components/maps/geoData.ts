import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';

/** Who drew a boundary file, shown under its map. */
export interface GeoCredit {
  text: string;
  href?: string;
  linkText?: string;
}

/**
 * Boundary files live in src/assets/geo and are loaded on demand (each is its
 * own chunk). To add a district map for another state, drop a TopoJSON file
 * there with an object named "districts" whose features carry `id` (e.g.
 * "AS-KMM", matching the data) and `name`, then register it below.
 *
 * india-states.topo.json is generated from reference-data/geo/states_map.geojson
 * by `npm run boundaries` (scripts/bci-data/stateBoundaries.mjs).
 */
const LAYERS: Record<
  string,
  { load: () => Promise<unknown>; object: string; credit: GeoCredit }
> = {
  states: {
    load: () => import('@/assets/geo/india-states.topo.json'),
    object: 'states',
    credit: { text: 'State boundaries: Bird Count India' },
  },
  'IN-KL': {
    load: () => import('@/assets/geo/kerala-districts.topo.json'),
    object: 'districts',
    // CC BY 4.0: the licence requires this credit.
    credit: {
      text: 'contributors, CC BY 4.0',
      href: 'https://github.com/datameet/maps',
      linkText: 'Boundaries © DataMeet',
    },
  },
};

export function hasGeoLayer(key: string | undefined): boolean {
  return Boolean(key && key in LAYERS);
}

export function geoCredit(key: string | undefined): GeoCredit | null {
  return (key && LAYERS[key]?.credit) || null;
}

export interface GeoShape {
  id: string;
  name: string;
  d: string;
  centroid: [number, number];
}

export interface GeoLayer {
  width: number;
  height: number;
  shapes: GeoShape[];
}

interface ShapeProps {
  id: string;
  name: string;
}

export async function loadGeoLayer(key: string, width = 600): Promise<GeoLayer> {
  const entry = LAYERS[key];
  if (!entry) throw new Error(`No boundary file registered for "${key}"`);
  const mod = (await entry.load()) as { default: Topology };
  const topology = mod.default;
  const object = topology.objects[entry.object] as GeometryCollection<ShapeProps>;
  const collection = feature(topology, object) as FeatureCollection<Geometry, ShapeProps>;

  // Fit the projection, then size the canvas to the shape's aspect ratio.
  const projection = geoMercator().fitWidth(width, collection);
  const path = geoPath(projection);
  const [[, y0], [, y1]] = path.bounds(collection);
  const height = Math.ceil(y1 - y0);
  projection.fitSize([width, height], collection);

  const shapes = collection.features
    .map((f: Feature<Geometry, ShapeProps>) => ({
      id: f.properties.id,
      name: f.properties.name,
      d: path(f) ?? '',
      centroid: path.centroid(f) as [number, number],
    }))
    .filter((s) => s.d);
  return { width, height, shapes };
}
