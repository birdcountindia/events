/**
 * Event photo galleries from results/<event>/photos.csv.
 *
 * Each event has its own folder under results/, named after the event's
 * address on the dashboard (/events/<event>), e.g. results/gbbc-2026/. The
 * event's coordinators list the photos they pick in its photos.csv, one row
 * per photo:
 *
 *   common_name,ml_asset_id,license,photographer_name,sample
 *   Indian Peafowl,612488413,,,
 *
 * - common_name: the bird, as the coordinator names it.
 * - ml_asset_id: the Macaulay Library asset number. "ML612488413" or the full
 *   https://macaulaylibrary.org/asset/612488413 link work too.
 * - license (optional): e.g. "CC BY-SA 4.0" when the photographer has released
 *   the photo under that licence. Left blank, the credit reads "© photographer".
 * - photographer_name (optional): the photographer, when the Macaulay Library
 *   page names someone else (pages of curated species photos can name the
 *   staff member who uploaded them). Wins over the page's name.
 * - sample (optional): "yes" for placeholder photos that coordinators haven't
 *   picked; the dashboard then says they are samples.
 *
 * After reading the Macaulay Library, the script writes what it found back
 * into the CSV, in the columns after these (ml_common_name, scientific_name,
 * photographer, location, date, width, height, ml_page, embed_url, image_url).
 * Those columns are filled by the script; edits to them are overwritten.
 *
 * For each asset the script reads the photographer, species, place and date
 * from the asset's Macaulay Library embed page (once; the answers are kept in
 * reference-data/ml-assets.json), and the image's width and height. Images
 * themselves are not copied: the dashboard shows them from the Macaulay
 * Library's image server and links each one to its page there.
 *
 * Every event on the dashboard gets a folder and an empty photos.csv if it
 * has none. All events' photos are written to public/data/event-photos.json.
 *
 * Run: npm run photos   (also safe offline once every asset is in the cache)
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** This file's path, or null when loaded by a test runner (no file: URL). */
const SELF = import.meta.url.startsWith('file:') ? fileURLToPath(import.meta.url) : null;
const ROOT = SELF ? join(SELF, '..', '..', '..') : process.cwd();
/** One folder per event: results/<event>/photos.csv. */
export const RESULTS_DIR = join(ROOT, 'results');
export const CSV_NAME = 'photos.csv';
/** The single CSV used before per-event files; split up once, then removed. */
const LEGACY_CSV = join(ROOT, 'public', 'data', 'event-photos.csv');
export const CACHE_PATH = join(ROOT, 'reference-data', 'ml-assets.json');
export const OUT_PATH = join(ROOT, 'public', 'data', 'event-photos.json');
const EVENTS_PATH = join(ROOT, 'public', 'data', 'bci', 'events.json');
const TAXONOMY_PATH = join(ROOT, 'reference-data', 'ebird-taxonomy-species.csv');

export const ML_PAGE = (id) => `https://macaulaylibrary.org/asset/${id}`;
export const ML_EMBED = (id) => `https://macaulaylibrary.org/asset/${id}/embed`;
/** Macaulay Library image server; width in px (160, 320, 480, 640, 900, 1200, 1800, 2400). */
export const ML_IMAGE = (id, width) =>
  `https://cdn.download.ams.birds.cornell.edu/api/v2/asset/${id}/${width}`;

/** Columns the script fills in from the Macaulay Library (in this order). */
export const DETAIL_COLUMNS = [
  'ml_common_name',
  'scientific_name',
  'photographer',
  'location',
  'date',
  'width',
  'height',
  'ml_page',
  'embed_url',
  'image_url',
];

const YES = /^(y|yes|true|1)$/i;

/** Header of a new, empty event CSV. */
export const INPUT_COLUMNS = [
  'common_name',
  'ml_asset_id',
  'license',
  'photographer_name',
  'sample',
];

/** One CSV line; fields with commas, quotes or line breaks are quoted. */
export const csvLine = (fields) =>
  fields
    .map((v) => {
      const t = v == null ? '' : String(v);
      return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    })
    .join(',');

/** Minimal CSV reader: quoted fields, doubled quotes, CRLF, BOM. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ''));
}

/** "612488413", "ML612488413" or an asset link → 612488413; null when unreadable. */
export function parseAssetId(value) {
  const m = String(value ?? '')
    .trim()
    .match(/^(?:ML)?(\d{4,})$|macaulaylibrary\.org\/asset\/(\d{4,})/i);
  return m ? Number(m[1] ?? m[2]) : null;
}

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const DATE = /^\d{1,2} [A-Z][a-z]{2} \d{4}$/;

/**
 * Details from an asset page's description meta tag, e.g.
 * "Macaulay Library ML612488413; Winter Wren; Nannus hiemalis; © Eric Bodker;
 * Humphreys, Tennessee, United States; 20 Dec 2023". Fields the page leaves
 * out stay null.
 */
export function parseAssetMeta(html) {
  const tag =
    html.match(/<meta[^>]+(?:property|name)="og:description"[^>]+content="([^"]*)"/i) ??
    html.match(/<meta[^>]+(?:property|name)="description"[^>]+content="([^"]*)"/i);
  if (!tag) return null;
  const parts = decode(tag[1])
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean);
  if (!/^Macaulay Library ML\d+$/.test(parts[0] ?? '')) return null;
  const by = parts.findIndex((p) => p.startsWith('©'));
  if (by < 0) return null;
  const species = parts.slice(1, by);
  const after = parts.slice(by + 1);
  const date = after.length && DATE.test(after.at(-1)) ? after.pop() : null;
  return {
    commonName: species[0] ?? null,
    scientificName: species[1] ?? null,
    photographer: parts[by].replace(/^©\s*/, '') || null,
    location: after.join('; ') || null,
    date,
  };
}

/** Width and height from the start of a JPEG file (its SOF marker). */
export function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const length = (buf[i + 2] << 8) + buf[i + 3];
    const isSof = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isSof)
      return { height: (buf[i + 5] << 8) + buf[i + 6], width: (buf[i + 7] << 8) + buf[i + 8] };
    i += 2 + length;
  }
  return null;
}

/** "CC BY-SA 4.0" → its Creative Commons deed; other text has no link. */
export function licenseUrl(license) {
  const m = String(license ?? '').match(/^CC\s*(BY(?:-NC)?(?:-SA|-ND)?)\s*(\d\.\d)$/i);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : null;
}

/**
 * Reads CSV rows into photos, using `lookup(id)` for each asset's details
 * ({ commonName, scientificName, photographer, location, date, width, height },
 * or null when unknown). Options:
 * - event: the event every row belongs to (an event's own photos.csv). Without
 *   it, each row needs an `event` column.
 * - knownEvents: events on the dashboard; rows for others are skipped.
 * - scientificFor(commonName): fills a scientific name the asset page leaves
 *   out (from the eBird taxonomy).
 * Returns photos grouped by event, warnings, and the CSV with the retrieved
 * details filled in.
 */
export async function buildEventPhotos(
  csvText,
  lookup,
  { event: fileEvent = null, knownEvents = null, scientificFor = null } = {},
) {
  const [header = [], ...rows] = parseCsv(csvText);
  const col = (name) => header.findIndex((h) => h.trim().toLowerCase() === name);
  const C = {
    event: col('event'),
    name: col('common_name'),
    id: col('ml_asset_id'),
    license: col('license'),
    sample: col('sample'),
    photographer: col('photographer_name'),
  };
  const warnings = [];
  if ((C.event < 0 && !fileEvent) || C.name < 0 || C.id < 0) {
    throw new Error(
      `photos CSV needs the columns ${fileEvent ? '' : 'event, '}common_name, ml_asset_id`,
    );
  }
  const events = {};
  const seen = new Set();
  // The CSV as written back: input columns as they were, details filled in.
  const outHeader = [...header.map((h) => h.trim())];
  for (const c of DETAIL_COLUMNS)
    if (!outHeader.some((h) => h.toLowerCase() === c)) outHeader.push(c);
  const at = (name) => outHeader.findIndex((h) => h.toLowerCase() === name);
  const outRows = rows.map((r) => outHeader.map((_, i) => r[i] ?? ''));
  const fill = (n, id, meta) => {
    const values = {
      ml_common_name: meta?.commonName,
      scientific_name: meta?.scientificName,
      photographer: meta?.photographer,
      location: meta?.location,
      date: meta?.date,
      width: meta?.width,
      height: meta?.height,
      ml_page: ML_PAGE(id),
      embed_url: ML_EMBED(id),
      image_url: ML_IMAGE(id, 1200),
    };
    for (const c of DETAIL_COLUMNS) outRows[n][at(c)] = values[c] ?? '';
  };
  for (const [n, row] of rows.entries()) {
    const line = n + 2;
    const event = (C.event >= 0 ? (row[C.event] ?? '').trim() : '') || fileEvent || '';
    const commonName = (row[C.name] ?? '').trim();
    const id = parseAssetId(row[C.id]);
    if (!event || id === null) {
      warnings.push(`line ${line}: needs an event and a Macaulay Library asset id; skipped`);
      continue;
    }
    if (knownEvents && !knownEvents.has(event)) {
      warnings.push(`line ${line}: no event "${event}" on the dashboard; skipped`);
      continue;
    }
    if (seen.has(`${event}:${id}`)) {
      warnings.push(`line ${line}: ML${id} is listed twice for ${event}; skipped`);
      continue;
    }
    seen.add(`${event}:${id}`);
    const found = await lookup(id);
    // A photographer named in the CSV wins over the asset page's.
    const named = C.photographer >= 0 ? (row[C.photographer] ?? '').trim() : '';
    const scientific =
      found?.scientificName || scientificFor?.(found?.commonName || commonName) || null;
    const meta =
      found || named || scientific
        ? {
            ...found,
            photographer: named || found?.photographer || null,
            scientificName: scientific,
          }
        : null;
    fill(n, id, meta);
    if (!found)
      warnings.push(`line ${line}: couldn't read details for ML${id}; shown without them`);
    else if (!found.commonName && !found.date && !named) {
      // Pages of curated species photos can name the uploader, not the photographer.
      warnings.push(
        `line ${line}: the Macaulay Library page for ML${id} lists no species or date; check that "${found.photographer}" is the photographer (or fill in photographer_name)`,
      );
    }
    if (
      meta?.commonName &&
      commonName &&
      meta.commonName.toLowerCase() !== commonName.toLowerCase()
    ) {
      warnings.push(
        `line ${line}: ML${id} is "${meta.commonName}" on the Macaulay Library, the CSV says "${commonName}"`,
      );
    }
    const license = C.license >= 0 ? (row[C.license] ?? '').trim() : '';
    const speciesName = commonName || meta?.commonName || `ML${id}`;
    const sample = C.sample >= 0 && YES.test((row[C.sample] ?? '').trim());
    (events[event] ??= []).push({
      id: `ML${id}`,
      assetId: id,
      speciesName,
      scientificName: meta?.scientificName ?? null,
      photographer: meta?.photographer ?? null,
      location: meta?.location ?? null,
      date: meta?.date ?? null,
      width: meta?.width ?? null,
      height: meta?.height ?? null,
      license: license || null,
      licenseUrl: licenseUrl(license),
      ...(sample ? { sample: true } : {}),
      sourceUrl: ML_PAGE(id),
      embedUrl: ML_EMBED(id),
      image: {
        src: ML_IMAGE(id, 640),
        fullSrc: ML_IMAGE(id, 1200),
        alt: `${speciesName}${meta?.photographer ? `, photographed by ${meta.photographer}` : ''}`,
      },
    });
  }
  const csv = [outHeader, ...outRows].map(csvLine).join('\n') + '\n';
  return { events, warnings, csv };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Asks the Macaulay Library for an asset's details and image size. */
async function fetchAsset(id) {
  const headers = { 'User-Agent': 'Mozilla/5.0 (BCI events dashboard; event photo credits)' };
  const page = await fetch(ML_EMBED(id), { headers });
  if (!page.ok) return null;
  const meta = parseAssetMeta(await page.text());
  if (!meta) return null;
  // The first few KB of the small image hold its width and height.
  const img = await fetch(ML_IMAGE(id, 320), { headers });
  const size = img.ok ? jpegSize(new Uint8Array(await img.arrayBuffer())) : null;
  return { ...meta, ...(size ?? { width: null, height: null }) };
}

const csvPath = (event) => join(RESULTS_DIR, event, CSV_NAME);
const display = (event) => `results/${event}/${CSV_NAME}`;

/**
 * Splits the old single CSV (with an `event` column) into per-event files,
 * once. An event whose own file already has rows is left as it is.
 */
function migrateLegacy(warn) {
  if (!existsSync(LEGACY_CSV)) return;
  const [header = [], ...rows] = parseCsv(readFileSync(LEGACY_CSV, 'utf8'));
  const e = header.findIndex((h) => h.trim().toLowerCase() === 'event');
  if (e < 0) return;
  const keep = header.map((_, i) => i).filter((i) => i !== e);
  const byEvent = new Map();
  for (const row of rows) {
    const event = (row[e] ?? '').trim();
    if (!event) continue;
    if (!byEvent.has(event)) byEvent.set(event, []);
    byEvent.get(event).push(keep.map((i) => row[i] ?? ''));
  }
  for (const [event, list] of byEvent) {
    const file = csvPath(event);
    if (existsSync(file) && parseCsv(readFileSync(file, 'utf8')).length > 1) {
      warn(
        `${display(event)} already has photos; its rows in public/data/event-photos.csv were not copied`,
      );
      continue;
    }
    mkdirSync(join(RESULTS_DIR, event), { recursive: true });
    writeFileSync(
      file,
      [keep.map((i) => header[i].trim()), ...list].map(csvLine).join('\n') + '\n',
    );
  }
  rmSync(LEGACY_CSV);
  console.log(
    `event-photos: moved public/data/event-photos.csv into ${byEvent.size} event folders`,
  );
}

async function main() {
  const warnings = [];
  const warn = (w) => warnings.push(w);
  migrateLegacy(warn);

  const knownEvents = existsSync(EVENTS_PATH)
    ? JSON.parse(readFileSync(EVENTS_PATH, 'utf8')).map((e) => e.slug)
    : [];
  // Every event gets its folder and CSV.
  let created = 0;
  for (const event of knownEvents) {
    if (existsSync(csvPath(event))) continue;
    mkdirSync(join(RESULTS_DIR, event), { recursive: true });
    writeFileSync(csvPath(event), csvLine(INPUT_COLUMNS) + '\n');
    created++;
  }
  if (created)
    console.log(`event-photos: created ${created} empty ${CSV_NAME} files under results/`);

  const cache = existsSync(CACHE_PATH) ? JSON.parse(readFileSync(CACHE_PATH, 'utf8')) : {};
  let fetched = 0;
  const lookup = async (id) => {
    if (cache[id]) return cache[id];
    try {
      if (fetched++) await sleep(400); // be gentle with the Macaulay Library
      const details = await fetchAsset(id);
      if (details) cache[id] = details;
      return details;
    } catch {
      return null;
    }
  };
  // Scientific names from the public eBird taxonomy, by common name.
  const scientific = new Map();
  if (existsSync(TAXONOMY_PATH)) {
    const [, ...taxa] = parseCsv(readFileSync(TAXONOMY_PATH, 'utf8'));
    for (const [common, sci] of taxa) if (common && sci) scientific.set(common.toLowerCase(), sci);
  }
  const scientificFor = (name) => (name ? (scientific.get(name.toLowerCase()) ?? null) : null);

  const known = new Set(knownEvents);
  const folders = existsSync(RESULTS_DIR)
    ? readdirSync(RESULTS_DIR).filter((d) => statSync(join(RESULTS_DIR, d)).isDirectory())
    : [];
  const events = {};
  for (const event of folders.sort()) {
    const file = csvPath(event);
    if (!existsSync(file)) continue;
    if (known.size && !known.has(event)) {
      warn(`${display(event)}: no event "${event}" on the dashboard; skipped`);
      continue;
    }
    const original = readFileSync(file, 'utf8');
    const result = await buildEventPhotos(original, lookup, { event, scientificFor });
    for (const w of result.warnings) warn(`${display(event)} ${w}`);
    // The retrieved details go back into the event's CSV, next to each row.
    if (result.csv !== original) writeFileSync(file, result.csv);
    if (result.events[event]?.length) events[event] = result.events[event];
  }
  writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2) + '\n');
  writeFileSync(OUT_PATH, JSON.stringify({ events }));
  for (const w of warnings) console.warn(`event-photos: ${w}`);
  const total = Object.values(events).reduce((n, list) => n + list.length, 0);
  console.log(
    `event-photos: ${total} photos for ${Object.keys(events).length} events → public/data/event-photos.json`,
  );
}

const runDirectly =
  process.argv[1] && SELF && resolve(SELF).toLowerCase() === resolve(process.argv[1]).toLowerCase();
if (runDirectly) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
