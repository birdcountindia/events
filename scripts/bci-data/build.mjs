#!/usr/bin/env node
/**
 * Builds the dashboard's data from the R pipeline outputs.
 *
 *   outputs/outputs/<CODE>/<YEAR>/…   (read only, never modified)
 *        ↓  this script  (npm run data)
 *   public/data/bci/events.json          every event edition (BCIEvent[])
 *   public/data/bci/results/<slug>.json  results per edition (EventResults)
 *   public/data/bci/species.json         species across all editions
 *   public/data/bci/home.json            homepage summary
 *   public/data/bci/files.json           output files the site may serve
 *
 * Three output layouts exist and are handled explicitly:
 *   regional  <CODE>_<Y>_stats.json + spec_list.json (per-day columns DAY1…DAYn)
 *   national  _stats_overall / _stats_daywise / _stats_geo / _regions / _overtime
 *   himalayan _stats_overall / _stats_geo / _stats_yoy / _regions (countries) / _overtime
 *
 * Nothing is invented: a value missing from the outputs is written as null
 * (or left out), never as 0. Files that hold personal data (observer names
 * or IDs) or raw eBird records are never listed for download.
 */
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createInterface } from 'node:readline';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import readWorkbook from 'read-excel-file/node';
import { CATALOG } from './catalog.mjs';
import { DISTRICT_DIR, districtMatcher } from './districtBoundaries.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUTPUTS = join(ROOT, 'outputs', 'outputs');
const DEST = join(ROOT, 'public', 'data', 'bci');
const PUBLIC_PREFIX = '/outputs/outputs';

const warnings = [];
const warn = (message) => {
  warnings.push(message);
  console.warn(`  ! ${message}`);
};

// ---------------------------------------------------------------- helpers

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const num = (v) =>
  v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v);
const round = (v, digits = 1) => (v === null ? null : Math.round(v * 10 ** digits) / 10 ** digits);
const mtime = (file) => statSync(file).mtime.toISOString();
const key = (name) =>
  String(name)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/grey/g, 'gray')
    .replace(/[^a-z0-9]/g, '');
const isoFromDayOfYear = (year, day) => new Date(Date.UTC(year, 0, day)).toISOString().slice(0, 10);
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const fmtInt = (n) => (n === null ? null : Math.round(n).toLocaleString('en-IN'));

/** Common name → scientific name, as written in the full_data CSVs (eBird taxonomy). */
const CSV_SCIENTIFIC = new Map();

/** Distinct OBSERVATION.DATE values in a full_data CSV (streamed; quoted fields may span lines). */
async function csvDates(file) {
  const dates = new Set();
  const rl = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let header = null;
  let col = -1;
  let nameCol = -1;
  let sciCol = -1;
  let pending = '';
  for await (const raw of rl) {
    const line = pending ? `${pending}\n${raw}` : raw;
    if ((line.match(/"/g) ?? []).length % 2 === 1) {
      pending = line;
      continue;
    }
    pending = '';
    const cells = [];
    let cur = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quoted) {
        if (c === '"' && line[i + 1] === '"') ((cur += '"'), i++);
        else if (c === '"') quoted = false;
        else cur += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') (cells.push(cur), (cur = ''));
      else cur += c;
    }
    cells.push(cur);
    if (!header) {
      header = cells;
      col = header.indexOf('OBSERVATION.DATE');
      nameCol = header.indexOf('COMMON.NAME');
      sciCol = header.indexOf('SCIENTIFIC.NAME');
      if (col < 0) throw new Error(`${file}: no OBSERVATION.DATE column`);
      continue;
    }
    if (cells[col]) dates.add(cells[col]);
    if (nameCol >= 0 && cells[nameCol] && !CSV_SCIENTIFIC.has(cells[nameCol])) {
      CSV_SCIENTIFIC.set(cells[nameCol], cells[sciCol] ?? '');
    }
  }
  return [...dates].sort();
}

/** True when a file contains observer names/IDs, so it must not be published. */
async function hasPersonalData(file) {
  if (/_full_data\.csv$/i.test(file)) return true;
  if (/\.(json|html|txt|csv)$/i.test(file)) {
    const text = readFileSync(file, 'utf8');
    return /FULL\.NAME|OBSERVER\.ID|\bobsr\d+/.test(text);
  }
  if (/\.xlsx$/i.test(file)) {
    const sheets = await readWorkbook(file);
    return sheets.some((s) =>
      (s.data[0] ?? []).some((h) => /FULL\.NAME|OBSERVER\.ID/.test(String(h))),
    );
  }
  return false;
}

// India map ids by state name (from the boundary file the map uses).
const STATE_IDS = new Map(
  readJson(join(ROOT, 'src/assets/geo/india-states.topo.json')).objects.states.geometries.map(
    (g) => [key(g.properties.name), g.properties.id],
  ),
);
STATE_IDS.set(key('Andaman and Nicobar Islands'), 'IN-AN');
const stateId = (name) => STATE_IDS.get(key(name)) ?? null;
// Places drawn on the India map inside a UT ("IN-DH:daman"), by name.
const PART_IDS = new Map(
  readJson(join(ROOT, 'src/assets/geo/india-states.topo.json'))
    .objects.states.geometries.filter((g) => g.properties.partOf)
    .map((g) => [key(g.properties.name), g.properties.id]),
);

// District map ids by name, per state (src/assets/geo/districts/<state id>.topo.json,
// from npm run boundaries). Accepts eBird's spellings where the boundary file differs.
const DISTRICT_LAYERS = Object.fromEntries(
  (existsSync(DISTRICT_DIR) ? readdirSync(DISTRICT_DIR) : [])
    .filter((f) => f.endsWith('.topo.json'))
    .map((f) => {
      const stateId = f.replace('.topo.json', '');
      const names = readJson(join(DISTRICT_DIR, f)).objects.districts.geometries.map(
        (g) => g.properties.name,
      );
      return [stateId, districtMatcher(stateId, names)];
    }),
);

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const STAT_LABELS = {
  eBirders: 'eBirders',
  checklists: 'Checklists',
  uniqueChecklists: 'Unique checklists',
  completeChecklists: 'Complete checklists',
  mediaChecklists: 'Checklists with media',
  species: 'Species',
  observations: 'Observations',
  locations: 'Locations',
  personHours: 'Person-hours',
  districts: 'Districts',
  states: 'States & UTs',
  countries: 'Countries',
  campuses: 'Campuses',
};
const stat = (statKey, value, source, asOf) => ({
  key: statKey,
  label: STAT_LABELS[statKey],
  value: value === null ? null : round(value, statKey === 'personHours' ? 0 : 0),
  source,
  asOf,
});

/** "Overall stats" rows ("Number of" / "Values") → keyed values. */
function overallStats(rows) {
  const by = Object.fromEntries(rows.map((r) => [r['Number of'], num(r.Values)]));
  return {
    eBirders: by.eBirders ?? null,
    observations: by.observations ?? null,
    checklists: by['lists (all types)'] ?? null,
    uniqueChecklists: by['unique lists'] ?? null,
    completeChecklists: by['complete lists'] ?? null,
    mediaChecklists: by['unique lists with media'] ?? null,
    species: by.species ?? null,
    locations: by.locations ?? null,
    personHours: by['person hours'] ?? null,
  };
}

const yearPoint = (r) => ({
  year: num(r.YEAR),
  eBirders: num(r.PARTICIPANTS),
  checklists: num(r['LISTS.ALL']),
  uniqueChecklists: num(r['LISTS.U']),
  species: num(r.SPECIES),
  districts: num(r.DISTRICTS),
  personHours: round(num(r.HOURS), 0),
});

/**
 * Each species' reporting frequency (%) per year, from overtime.json's
 * "Yearly common species" (what the pipeline's common-species plot draws).
 * A year a species isn't listed for is null, not 0. Most frequent this year first.
 */
function speciesTrendFrom(overtime, year) {
  const rows = overtime?.['Yearly common species'] ?? [];
  if (!rows.length) return null;
  const years = [...new Set(rows.map((r) => num(r.YEAR)))]
    .filter((y) => y !== null)
    .sort((a, b) => a - b);
  const bySpecies = new Map();
  for (const r of rows) {
    const freq = bySpecies.get(r['COMMON.NAME']) ?? years.map(() => null);
    freq[years.indexOf(num(r.YEAR))] = round(num(r['REP.FREQ']), 2);
    bySpecies.set(r['COMMON.NAME'], freq);
  }
  const now = years.indexOf(year);
  const species = [...bySpecies]
    .map(([name, freq]) => ({ name, freq }))
    .sort((a, b) => (b.freq[now] ?? -1) - (a.freq[now] ?? -1) || a.name.localeCompare(b.name));
  return { years, species };
}

const speciesEntry = (name, frequency, scientificName = '') => ({
  code: `sp-${key(name)}`,
  commonName: name,
  scientificName,
  checklists: null,
  frequency: round(num(frequency), 2),
});

/** Downloadable summary files of a folder, with personal-data files excluded. */
const DOWNLOAD_LABELS = [
  [/_stats_overall\./, 'Overall statistics'],
  [/_stats_daywise\./, 'Day-wise statistics'],
  [/_stats_geo\./, 'State & district statistics'],
  [/_stats_yoy\./, 'Year-on-year statistics'],
  [/_stats\./, 'Participation statistics'],
  [/_regions\./, 'Regional statistics'],
  [/_overtime\./, 'Statistics over the years'],
  [/spec_?list\./, 'Species list'],
  [/_data\.xlsx$/, 'Summary workbook'],
  [/_summary\.txt$/, 'Summary text'],
  [/_stateseffortmap\.html$/, 'Checklists per state (interactive map)'],
  [/_distseffortmap\.html$/, 'Checklists per district (interactive map)'],
  [/_CBC\.html$/, 'Campus map (interactive)'],
  [/_pointmap\.png$/, 'Map of checklist locations'],
  [/_regionmap\.png$/, 'Map of regions'],
  [/_overtime_participation\.png$/, 'Plot: participation over the years'],
  [/_overtime_effort\.png$/, 'Plot: effort over the years'],
  [/_overtime_species\.png$/, 'Plot: species over the years'],
  [/_overtime_spread\.png$/, 'Plot: geographic spread over the years'],
  [/_overtime_commonspecies\.png$/, 'Plot: common species over the years'],
];
const labelFor = (file) => DOWNLOAD_LABELS.find(([re]) => re.test(file))?.[1] ?? file;

const served = new Set();
const publicUrl = (absolute) => {
  const rel = relative(OUTPUTS, absolute).split('\\').join('/');
  served.add(rel);
  return `${PUBLIC_PREFIX}/${rel.split('/').map(encodeURIComponent).join('/')}`;
};

async function downloadsFor(dir, only) {
  // Spreadsheets, maps and text only: JSON files aren't offered for download.
  const files = readdirSync(dir).filter((f) => !/.json$/i.test(f) && (!only || only.test(f)));
  const out = [];
  for (const f of files.sort()) {
    const abs = join(dir, f);
    if (await hasPersonalData(abs)) continue;
    out.push({
      label: labelFor(f),
      filename: f,
      format: f.split('.').pop().toUpperCase(),
      bytes: statSync(abs).size,
      href: publicUrl(abs),
    });
  }
  return out;
}

/** Generated plots and maps in a folder, attached to the section they belong to. */
function assetsFor(dir, only) {
  const files = readdirSync(dir).filter((f) => !only || only.test(f));
  const assets = [];
  for (const f of files.sort()) {
    const abs = join(dir, f);
    if (/_overtime_\w+\.png$/.test(f))
      assets.push({
        kind: 'plot',
        section: 'trends',
        title: labelFor(f).replace('Plot: ', ''),
        src: publicUrl(abs),
      });
    else if (/_(pointmap|regionmap)\.png$/.test(f))
      assets.push({ kind: 'map', section: 'where', title: labelFor(f), src: publicUrl(abs) });
    else if (/(effortmap|_CBC)\.html$/.test(f))
      assets.push({
        kind: 'interactive-map',
        section: 'where',
        title: labelFor(f),
        src: publicUrl(abs),
      });
  }
  return assets;
}

/** Summary paragraphs from a data.xlsx "Summary text" sheet (template placeholders dropped). */
async function summaryText(file) {
  const sheets = await readWorkbook(file);
  const sheet = sheets.find((s) => s.sheet === 'Summary text');
  if (!sheet) return null;
  const rows = sheet.data
    .slice(1)
    .map((r) => String(r[0] ?? '').trim())
    .filter(Boolean);
  const [title, ...rest] = rows;
  const match = title?.match(/^(.*) summary \((\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})\)$/);
  return {
    name: match?.[1] ?? null,
    start: match?.[2] ?? null,
    end: match?.[3] ?? null,
    paragraphs: rest.filter((p) => !/^\[.*\]$/.test(p)),
    notable: (sheets.find((s) => s.sheet === 'Notable species (SoIB)')?.data.slice(1) ?? []).map(
      (r) => ({
        name: String(r[0]),
        soib: String(r[1]),
        endemicToIndia: r[2] === true || r[2] === 'TRUE',
      }),
    ),
  };
}

/** SoIB High-priority species named in a summary paragraph. */
function soibFromParagraph(text) {
  const m = text.match(/High Priority in the SoIB \d{4} report \([^)]*\):\s*([^.]*)\./);
  return m
    ? m[1]
        .split(',')
        .map((s) => ({ name: s.trim(), soib: 'High' }))
        .filter((s) => s.name)
    : [];
}

const note = (slug, paragraphs, source) =>
  paragraphs.length
    ? [
        {
          id: `${slug}-summary`,
          author: 'Bird Count India',
          role: `Event summary (${source})`,
          title: 'Summary',
          body: paragraphs.join('\n\n'),
        },
      ]
    : [];

// ---------------------------------------------------------------- eBird references

/**
 * Locations per edition, counted from the raw records (npm run locations →
 * reference-data/event-locations.json), for the regional outputs, which don't
 * state them. Used only when the same records reproduce that edition's own
 * observers and checklists (see regionalLocations).
 */
const EVENT_LOCATIONS = existsSync(join(ROOT, 'reference-data', 'event-locations.json'))
  ? readJson(join(ROOT, 'reference-data', 'event-locations.json'))
  : {};

/**
 * Locations for a regional edition, or null. The regional outputs count
 * complete checklists (ALL.SPECIES.REPORTED) as "checklists"; the count is
 * used only if the raw records give the same checklists and observers.
 */
function regionalLocations(code, year, eBirders, checklists) {
  const e = EVENT_LOCATIONS[`${code}/${year}`];
  if (!e) return null;
  if (e.completeChecklists !== checklists || e.observers !== eBirders) {
    warn(
      `${code}/${year}: locations not shown; the raw records give ${e.completeChecklists} checklists and ${e.observers} observers, the outputs ${checklists} and ${eBirders}`,
    );
    return null;
  }
  return e.locations;
}

/**
 * Participants' names per edition (npm run participants →
 * reference-data/participants.json). Anonymous eBird accounts and anyone in
 * reference-data/participants-optout.txt (one name per line) are left out.
 */
const PARTICIPANTS = existsSync(join(ROOT, 'reference-data', 'participants.json'))
  ? readJson(join(ROOT, 'reference-data', 'participants.json'))
  : {};
const OPT_OUT_FILE = join(ROOT, 'reference-data', 'participants-optout.txt');
const OPT_OUT = new Set(
  (existsSync(OPT_OUT_FILE) ? readFileSync(OPT_OUT_FILE, 'utf8') : '')
    .split(/\r?\n/)
    .map((l) => l.trim().toLowerCase())
    .filter((l) => l && !l.startsWith('#')),
);
const participantsBySlug = {};
/** Species frequency per year, per edition (written to species-trends/<slug>.json). */
const speciesTrendsBySlug = {};
function participantsFor(slug, code, year) {
  const entry = PARTICIPANTS[`${code}/${year}`];
  if (!entry) return;
  const names = entry.names.filter(
    (n) => !/^anonymous( anonymous)?$/i.test(n) && !OPT_OUT.has(n.toLowerCase()),
  );
  participantsBySlug[slug] = { observers: entry.observers, names };
}

/** eBird region codes by name, as written in the raw CSVs (reference-data/ebird-regions.json). */
const EBIRD_REGIONS = existsSync(join(ROOT, 'reference-data', 'ebird-regions.json'))
  ? readJson(join(ROOT, 'reference-data', 'ebird-regions.json'))
  : { countries: {}, states: {}, districts: {} };

/**
 * eBird species codes (reference-data/ebird-taxonomy-species.csv, from the
 * public eBird taxonomy), by common name, with the scientific name to check.
 */
function loadEbirdTaxonomy() {
  const file = join(ROOT, 'reference-data', 'ebird-taxonomy-species.csv');
  const map = new Map();
  if (!existsSync(file)) {
    warn('reference-data/ebird-taxonomy-species.csv not found; no eBird/SoIB/BoW species links');
    return map;
  }
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/).slice(1)) {
    if (!line) continue;
    const cells = line
      .match(/("([^"]|"")*"|[^,]*)(,|$)/g)
      .map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
    map.set(cells[0], { scientificName: cells[1], code: cells[2] });
  }
  return map;
}
const EBIRD_TAXONOMY = loadEbirdTaxonomy();

/** eBird species code for a common name; the scientific name must agree when known. */
function ebirdCode(commonName, scientificName) {
  const t = EBIRD_TAXONOMY.get(commonName);
  if (!t) return undefined;
  if (scientificName && key(scientificName) !== key(t.scientificName)) return undefined;
  return t.code;
}

// ---------------------------------------------------------------- species reference

const REFERENCE = join(ROOT, 'reference-data', '02_SoIB_2026_main_v0.xlsx');
const REFERENCE_SHEET = 'India';
const PHOTO_DIR = join(ROOT, 'public', 'images', 'cropped_480x320', 'cropped_480x320');

/**
 * The SoIB reference sheet's India rows, keyed by eBird 2025 English name
 * (the outputs use eBird names). Values are copied as written; blanks become
 * null (e.g. SoIB priority blank = not assessed).
 */
async function loadReference() {
  if (!existsSync(REFERENCE)) {
    warn(`${relative(ROOT, REFERENCE)} not found; species classifications unavailable`);
    return null;
  }
  const sheet = (await readWorkbook(REFERENCE)).find((s) => s.sheet === REFERENCE_SHEET);
  if (!sheet) throw new Error(`${REFERENCE}: no "${REFERENCE_SHEET}" sheet`);
  const [header, ...rows] = sheet.data;
  const col = (name) => {
    const i = header.indexOf(name);
    if (i < 0) throw new Error(`${REFERENCE}: column "${name}" missing`);
    return i;
  };
  const C = {
    name: col('eBird.English.Name.2025'),
    sci: col('eBird.Scientific.Name.2025'),
    soib: col('SoIB 2023 Priority Status'),
    iucn: col('IUCN Category'),
    endemicity: col('Endemicity'),
    india: col('Endemic to India'),
    sub: col('Endemic to Subcontinent'),
    him: col('Endemic to Himalaya'),
    migratory: col('Migratory Status within India'),
  };
  const text = (v) =>
    v === null || v === undefined || String(v).trim() === '' ? null : String(v).trim();
  const bool = (v) => v === true || v === 'TRUE' || v === 'true';
  const map = new Map();
  for (const r of rows) {
    const name = text(r[C.name]);
    if (!name) continue;
    if (map.has(name)) warn(`reference: duplicate eBird name "${name}"`);
    map.set(name, {
      scientificName: text(r[C.sci]) ?? '',
      status: {
        soib: text(r[C.soib]),
        iucn: text(r[C.iucn]),
        endemicity: text(r[C.endemicity]),
        endemicToIndia: bool(r[C.india]),
        endemicToSubcontinent: bool(r[C.sub]),
        endemicToHimalaya: bool(r[C.him]),
        migratory: text(r[C.migratory]),
      },
    });
  }
  return map;
}

/**
 * Classification for one species: exact eBird English name, and the
 * scientific name must agree when the outputs give one. Otherwise none.
 */
function classify(reference, commonName, scientificName) {
  const row = reference?.get(commonName);
  if (!row) return null;
  if (scientificName && key(scientificName) !== key(row.scientificName)) {
    warn(
      `reference: "${commonName}" is ${scientificName} in the outputs but ${row.scientificName} in the reference; not classified`,
    );
    return null;
  }
  return row;
}

// ---------------------------------------------------------------- per layout

/** regional: <CODE>_<Y>_stats.json + spec_list.json */
async function regional(code, year, dir) {
  const statsFile = join(dir, `${code}_${year}_stats.json`);
  const stats = readJson(statsFile);
  const species = readJson(join(dir, 'spec_list.json'));
  const asOf = mtime(statsFile);
  const overall = stats['Participation (overall)'];
  const totals = Object.fromEntries(overall.map((r) => [r.TOTAL, r]));
  const dayCols = Object.keys(overall[0]).filter((k) => /^DAY\d+$/.test(k));
  const stateName = overall[0]['REGION.NAME'];
  const stateCode = stateId(stateName);

  const csv = join(dir, `${code}_${year}_full_data.csv`);
  let dates = existsSync(csv) ? await csvDates(csv) : [];
  if (!existsSync(csv))
    warn(
      `${code} ${year}: no full_data.csv, so day dates come only from the summary text (the raw CSVs aren't in git)`,
    );
  const xlsx = join(dir, `${code}_${year}_data.xlsx`);
  const summary = existsSync(xlsx) ? await summaryText(xlsx) : null;
  if (dates.length !== dayCols.length) {
    warn(
      `${code} ${year}: ${dates.length} dates in full_data.csv but ${dayCols.length} DAY columns; day dates left out`,
    );
    dates = [];
  }
  const start = summary?.start ?? dates[0] ?? null;
  const end = summary?.end ?? dates.at(-1) ?? null;
  if (summary?.start && dates[0] && summary.start !== dates[0])
    warn(`${code} ${year}: summary start ${summary.start} ≠ first CSV date ${dates[0]}`);

  const byRegion = new Map();
  const merge = (rows, field) => {
    for (const r of rows ?? []) {
      const entry = byRegion.get(r.REGION) ?? { code: r.REGION, name: r['REGION.NAME'] };
      entry[field] = num(r['ALL.DAYS']);
      byRegion.set(r.REGION, entry);
    }
  };
  merge(stats['Checklists per subregion'], 'checklists');
  merge(stats['Species per subregion'], 'species');
  merge(stats['Observers per subregion'], 'eBirders');
  const layer = DISTRICT_LAYERS[stateCode];
  const regions = [...byRegion.values()].map((r) => ({
    id: layer?.(r.name) ?? r.code,
    code: r.code,
    ebirdRegion: r.code,
    name: r.name,
    checklists: r.checklists ?? null,
    species: r.species ?? null,
    eBirders: r.eBirders ?? null,
  }));
  if (layer)
    for (const r of regions)
      if (r.id === r.code)
        warn(`${code} ${year}: district "${r.name}" not found on the ${stateCode} map`);

  const daily = dayCols.map((d, i) => ({
    day: i + 1,
    date: dates[i] ?? null,
    eBirders: num(totals.OBSERVERS?.[d]),
    checklists: num(totals.CHECKLISTS?.[d]),
    species: num(totals.SPECIES?.[d]),
  }));

  const perRegion = new Map();
  for (const r of species.Subregions ?? []) {
    const list = perRegion.get(r['REGION.NAME']) ?? [];
    list.push(r);
    perRegion.set(r['REGION.NAME'], list);
  }

  const txt = join(dir, `${code}_${year}_summary.txt`);
  const paragraphs =
    summary?.paragraphs ??
    (existsSync(txt)
      ? readFileSync(txt, 'utf8')
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
      : []);
  const notable = summary?.notable?.length
    ? summary.notable
    : paragraphs.flatMap(soibFromParagraph);

  const eBirders = num(totals.OBSERVERS?.['ALL.DAYS']);
  const checklists = num(totals.CHECKLISTS?.['ALL.DAYS']);
  const speciesCount = num(totals.SPECIES?.['ALL.DAYS']);
  return {
    start,
    end,
    asOf,
    scope: {
      level: 'state',
      stateCode: stateCode ?? undefined,
      stateName,
      ebirdRegion: overall[0].REGION,
    },
    headline: {
      eBirders,
      checklists,
      species: speciesCount,
      days: dayCols.length,
      place: stateName,
      regionsCount: regions.length,
      regionNoun: 'districts',
    },
    history: [
      {
        year,
        eBirders,
        checklists,
        species: speciesCount,
        districts: regions.filter((r) => r.checklists).length,
        personHours: null,
      },
    ],
    results: {
      kpis: [
        stat('eBirders', eBirders, 'outputs', asOf),
        stat('checklists', checklists, 'outputs', asOf),
        stat('species', speciesCount, 'outputs', asOf),
        stat('locations', regionalLocations(code, year, eBirders, checklists), 'outputs', asOf),
        stat('districts', regions.filter((r) => r.checklists).length, 'outputs', asOf),
      ],
      daily,
      regions,
      regionLevel: 'district',
      // Every district of the state, for rankings (same figures as regions).
      districts: regions.map((r) => ({
        name: r.name,
        state: stateName,
        checklists: r.checklists,
        species: r.species,
        eBirders: r.eBirders,
        ebirdRegion: r.ebirdRegion,
      })),
      topSpecies: [...(species.Overall ?? [])]
        .sort((a, b) => (num(b['REP.FREQ']) ?? 0) - (num(a['REP.FREQ']) ?? 0))
        .map((r) => speciesEntry(r['COMMON.NAME'], r['REP.FREQ'])),
      speciesByRegion: [...perRegion].map(([region, rows]) => ({
        region,
        species: rows
          .sort((a, b) => (num(b['REP.FREQ']) ?? 0) - (num(a['REP.FREQ']) ?? 0))
          .slice(0, 5)
          .map((r) => r['COMMON.NAME']),
      })),
      notes: note(
        `${code}-${year}`,
        paragraphs,
        existsSync(txt) ? `${code}_${year}_summary.txt` : `${code}_${year}_data.xlsx`,
      ),
      notableSpecies: notable,
      assets: assetsFor(dir),
      downloads: await downloadsFor(dir),
    },
  };
}

/** national: GBBC, EBD, WBD */
async function national(code, year, dir) {
  const p = (suffix) => join(dir, `${code}_${year}_${suffix}`);
  const asOf = mtime(p('stats_overall.json'));
  const o = overallStats(readJson(p('stats_overall.json'))['Overall stats']);
  const common = readJson(p('stats_overall.json'))['Overall common species'] ?? [];
  const daywise = readJson(p('stats_daywise.json'))['Summary per day'] ?? [];
  const geo = readJson(p('stats_geo.json'));
  const overtime = existsSync(p('overtime.json')) ? readJson(p('overtime.json')) : null;
  const broad = existsSync(p('regions.json')) ? readJson(p('regions.json')) : null;

  const daily = [...daywise]
    .sort((a, b) => a['DAY.M'] - b['DAY.M'])
    .map((r, i) => ({
      day: i + 1,
      date: isoFromDayOfYear(year, r['DAY.M']),
      eBirders: num(r['NO.BIRDERS']),
      checklists: num(r['NO.LISTS']),
      species: null,
    }));

  const districtRows = geo['Stats per district'] ?? [];
  const districtsByState = new Map();
  for (const d of districtRows)
    if (num(d['LISTS.ALL']))
      districtsByState.set(d['STATE.NAME'], (districtsByState.get(d['STATE.NAME']) ?? 0) + 1);
  const regions = (geo['Stats per state'] ?? []).map((r) => {
    const id = stateId(r['STATE.NAME']);
    // A row with no shape of its own (e.g. "Daman and Diu") whose districts are
    // each drawn on the India map (Daman, Diu): the map shows each district
    // with its own figures from "Stats per district". Tables keep the one row.
    let parts;
    if (!id) {
      const rows = districtRows.filter((d) => d['STATE.NAME'] === r['STATE.NAME']);
      if (rows.length && rows.every((d) => PART_IDS.has(key(d['DISTRICT.NAME'])))) {
        parts = rows.map((d) => ({
          id: PART_IDS.get(key(d['DISTRICT.NAME'])),
          ebirdRegion: EBIRD_REGIONS.districts[`${d['STATE.NAME']}|${d['DISTRICT.NAME']}`],
          name: d['DISTRICT.NAME'],
          checklists: num(d['LISTS.ALL']),
          species: num(d.SPECIES),
          eBirders: num(d.PARTICIPANTS),
        }));
      } else {
        warn(`${code} ${year}: "${r['STATE.NAME']}" isn't on the India map; listed in tables only`);
      }
    }
    return {
      id: id ?? `x-${slugify(r['STATE.NAME'])}`,
      ebirdRegion: EBIRD_REGIONS.states[`India|${r['STATE.NAME']}`] ?? undefined,
      name: r['STATE.NAME'],
      checklists: num(r['LISTS.ALL']),
      species: num(r.SPECIES),
      eBirders: num(r.PARTICIPANTS),
      districtsCovered: districtsByState.get(r['STATE.NAME']) ?? null,
      ...(parts && { parts }),
    };
  });

  const broadCommon = new Map();
  for (const r of broad?.['Common species'] ?? []) {
    const list = broadCommon.get(r.REGION1) ?? [];
    list.push(r);
    broadCommon.set(r.REGION1, list);
  }
  const history = (overtime?.['Yearly stats'] ?? []).map(yearPoint).sort((a, b) => a.year - b.year);
  const districts = districtRows.filter((d) => num(d['LISTS.ALL'])).length;

  return {
    start: daily[0]?.date ?? null,
    end: daily.at(-1)?.date ?? null,
    asOf,
    scope: { level: 'national', ebirdRegion: 'IN' },
    speciesTrend: speciesTrendFrom(overtime, year),
    headline: {
      eBirders: o.eBirders,
      checklists: o.checklists,
      species: o.species,
      days: daily.length,
      place: 'India',
      regionsCount: regions.length,
      regionNoun: 'states & UTs',
    },
    history,
    results: {
      kpis: [
        stat('eBirders', o.eBirders, 'outputs', asOf),
        stat('checklists', o.checklists, 'outputs', asOf),
        stat('species', o.species, 'outputs', asOf),
        stat('uniqueChecklists', o.uniqueChecklists, 'outputs', asOf),
        stat('completeChecklists', o.completeChecklists, 'outputs', asOf),
        stat('mediaChecklists', o.mediaChecklists, 'outputs', asOf),
        stat('observations', o.observations, 'outputs', asOf),
        stat('locations', o.locations, 'outputs', asOf),
        stat('personHours', o.personHours, 'outputs', asOf),
        stat('states', regions.filter((r) => r.checklists).length, 'outputs', asOf),
        stat('districts', districts, 'outputs', asOf),
      ],
      daily,
      regions,
      regionLevel: 'state',
      // "Stats per district": every district in India (0 = listed, no checklists).
      districts: districtRows.map((d) => ({
        name: d['DISTRICT.NAME'],
        state: d['STATE.NAME'],
        checklists: num(d['LISTS.ALL']),
        species: num(d.SPECIES),
        eBirders: num(d.PARTICIPANTS),
        ebirdRegion: EBIRD_REGIONS.districts[`${d['STATE.NAME']}|${d['DISTRICT.NAME']}`],
      })),
      // The full species list (_speclist), with reporting frequency from
      // "Overall common species" where it has one (otherwise null, not 0).
      topSpecies: (() => {
        const freq = new Map(common.map((r) => [r['COMMON.NAME'], r['REP.FREQ']]));
        const names = existsSync(p('speclist.json'))
          ? (readJson(p('speclist.json'))['Species list'] ?? []).map((r) => r['COMMON.NAME'])
          : common.map((r) => r['COMMON.NAME']);
        return names
          .map((n) => speciesEntry(n, freq.get(n) ?? null))
          .sort((a, b) => (b.frequency ?? -1) - (a.frequency ?? -1));
      })(),
      speciesByRegion: [...broadCommon].map(([region, rows]) => ({
        region,
        species: rows
          .sort((a, b) => b['REP.FREQ'] - a['REP.FREQ'])
          .slice(0, 5)
          .map((r) => r['COMMON.NAME']),
      })),
      broadRegions: (broad?.Stats ?? []).map((r) => ({
        name: r.REGION1,
        eBirders: num(r.PARTICIPANTS),
        checklists: num(r['LISTS.ALL']),
        species: num(r.SPECIES),
      })),
      notes: [],
      notableSpecies: [],
      assets: assetsFor(dir, new RegExp(`^${code}_${year}_(?!CBC)`)),
      downloads: await downloadsFor(dir, new RegExp(`^${code}_${year}_(?!CBC)`)),
    },
    extraNotes: async (slug) => {
      const xlsx = p('data.xlsx');
      if (!existsSync(xlsx)) return { notes: [], notable: [] };
      const s = await summaryText(xlsx);
      return {
        notes: note(slug, s?.paragraphs ?? [], `${code}_${year}_data.xlsx`),
        notable: s?.notable ?? [],
        name: s?.name,
        start: s?.start,
        end: s?.end,
      };
    },
  };
}

/** himalayan: HBC */
async function himalayan(code, year, dir) {
  const p = (suffix) => join(dir, `${code}_${year}_${suffix}`);
  const asOf = mtime(p('stats_overall.json'));
  const o = overallStats(readJson(p('stats_overall.json'))['Overall stats']);
  const geo = readJson(p('stats_geo.json'));
  const rg = readJson(p('regions.json'));
  const sp = readJson(p('speclist.json'));
  const overtime = readJson(p('overtime.json'));
  const csv = p('full_data.csv');
  const dates = existsSync(csv) ? await csvDates(csv) : [];
  if (!dates.length)
    warn(`${code} ${year}: no full_data.csv, so no dates (the raw CSVs aren't in git)`);
  const countryCode = { India: 'IN', Nepal: 'NP', Bhutan: 'BT' };
  const regions = (rg['Stats (countries)'] ?? []).map((r) => ({
    id: countryCode[r.COUNTRY] ?? slugify(r.COUNTRY),
    ebirdRegion: EBIRD_REGIONS.countries[r.COUNTRY] ?? countryCode[r.COUNTRY],
    name: r.COUNTRY,
    checklists: num(r['LISTS.ALL']),
    species: num(r.SPECIES),
    eBirders: num(r.PARTICIPANTS),
    statesCovered: num(r['NO.STATES']),
    statesTotal: num(r['TOT.STATES']),
  }));
  const byCountry = new Map();
  for (const r of sp['By country'] ?? []) {
    const list = byCountry.get(r.COUNTRY) ?? [];
    list.push(r);
    byCountry.set(r.COUNTRY, list);
  }
  const districts = (geo['Districtwise summary'] ?? []).filter((d) => num(d['LISTS.ALL'])).length;
  return {
    start: dates[0] ?? null,
    end: dates.at(-1) ?? null,
    asOf,
    scope: { level: 'multi-country', countries: regions.map((r) => r.id) },
    headline: {
      eBirders: o.eBirders,
      checklists: o.checklists,
      species: o.species,
      days: dates.length,
      place: regions.map((r) => r.name).join(', '),
      regionsCount: regions.length,
      regionNoun: 'countries',
    },
    history: (overtime['Yearly stats'] ?? []).map(yearPoint).sort((a, b) => a.year - b.year),
    speciesTrend: speciesTrendFrom(overtime, year),
    results: {
      kpis: [
        stat('eBirders', o.eBirders, 'outputs', asOf),
        stat('checklists', o.checklists, 'outputs', asOf),
        stat('species', o.species, 'outputs', asOf),
        stat('uniqueChecklists', o.uniqueChecklists, 'outputs', asOf),
        stat('completeChecklists', o.completeChecklists, 'outputs', asOf),
        stat('mediaChecklists', o.mediaChecklists, 'outputs', asOf),
        stat('observations', o.observations, 'outputs', asOf),
        stat('locations', o.locations, 'outputs', asOf),
        stat('personHours', o.personHours, 'outputs', asOf),
        stat('countries', regions.length, 'outputs', asOf),
        stat('districts', districts, 'outputs', asOf),
      ],
      daily: [],
      regions,
      regionLevel: 'country',
      // "Districtwise summary" across Bhutan, India and Nepal.
      districts: (geo['Districtwise summary'] ?? []).map((d) => ({
        name: d['DISTRICT.NAME'],
        state: d['STATE.NAME'],
        country: d.COUNTRY,
        checklists: num(d['LISTS.ALL']),
        species: num(d.SPECIES),
        eBirders: num(d.PARTICIPANTS),
        ebirdRegion: EBIRD_REGIONS.districts[`${d['STATE.NAME']}|${d['DISTRICT.NAME']}`],
      })),
      topSpecies: [...(sp['All regions combined'] ?? [])]
        .sort((a, b) => b['REP.FREQ'] - a['REP.FREQ'])
        .map((r) => speciesEntry(r['COMMON.NAME'], r['REP.FREQ'], r['SCIENTIFIC.NAME'] ?? '')),
      speciesByRegion: [...byCountry].map(([region, rows]) => ({
        region,
        species: rows
          .sort((a, b) => b['REP.FREQ'] - a['REP.FREQ'])
          .slice(0, 5)
          .map((r) => r['COMMON.NAME']),
      })),
      broadRegions: (rg['Stats (regions)'] ?? []).map((r) => ({
        name: r.REGION1,
        eBirders: num(r.PARTICIPANTS),
        checklists: num(r['LISTS.ALL']),
        species: num(r.SPECIES),
      })),
      notes: [],
      notableSpecies: [],
      assets: assetsFor(dir),
      downloads: await downloadsFor(dir),
    },
  };
}

/** Campus Bird Count, from the GBBC folder's CBC files. */
function campus(code, year, dir) {
  const file = join(dir, `GBBC_${year}_CBC.json`);
  const asOf = mtime(file);
  const campuses = (readJson(file)['Campus stats'] ?? []).map((c) => ({
    id: `cbc-${slugify(c.CAMPUS)}`,
    name: c.CAMPUS,
    species: num(c.SPECIES),
    eBirders: num(c.PARTICIPANTS),
    checklists: num(c['LISTS.ALL']),
    mostCommonSpecies: c['MOST.COM'] || null,
  }));
  return {
    asOf,
    campuses,
    assets: assetsFor(dir, /_CBC\.html$/),
    downloads: () => downloadsFor(dir, /_CBC\./),
  };
}

// ---------------------------------------------------------------- assemble

const LAYOUT_OF = (dir, code, year) =>
  existsSync(join(dir, `${code}_${year}_stats_yoy.json`))
    ? himalayan
    : existsSync(join(dir, `${code}_${year}_stats_daywise.json`))
      ? national
      : existsSync(join(dir, `${code}_${year}_stats.json`))
        ? regional
        : null;

/** One factual sentence from the headline figures (the page shows the dates separately). */
function describe(h) {
  if (h.eBirders === null || h.checklists === null || h.species === null) return '';
  return `${fmtInt(h.eBirders)} eBirders uploaded ${fmtInt(h.checklists)} checklists reporting ${fmtInt(h.species)} species across ${h.place}.`;
}

const tone = { main: 'mustard', regional: 'forest', partner: 'sky' };

async function main() {
  if (!existsSync(OUTPUTS)) throw new Error(`Not found: ${OUTPUTS}`);
  console.log(`Reading ${relative(ROOT, OUTPUTS)}`);
  rmSync(DEST, { recursive: true, force: true });
  mkdirSync(join(DEST, 'results'), { recursive: true });

  const editions = [];
  for (const code of readdirSync(OUTPUTS).sort()) {
    const meta = CATALOG[code];
    if (!meta) {
      warn(`${code}: no catalog entry in scripts/bci-data/catalog.mjs; skipped`);
      continue;
    }
    for (const yearDir of readdirSync(join(OUTPUTS, code)).sort()) {
      const year = Number(yearDir);
      const dir = join(OUTPUTS, code, yearDir);
      if (meta.duplicateOf) {
        const twin = join(OUTPUTS, meta.duplicateOf, yearDir);
        const same =
          existsSync(twin) &&
          readFileSync(join(dir, 'spec_list.json'), 'utf8') ===
            readFileSync(join(twin, 'spec_list.json'), 'utf8');
        console.log(
          `  ${code} ${year}: ${same ? `identical to ${meta.duplicateOf}; used only as the festival page` : 'festival page'}`,
        );
        editions.push({ code, year, meta, parentOnly: true });
        continue;
      }
      const layout = LAYOUT_OF(dir, code, year);
      if (!layout) {
        warn(`${code} ${year}: unrecognised output layout; skipped`);
        continue;
      }
      console.log(`  ${code} ${year}: ${layout.name}`);
      editions.push({ code, year, meta, dir, data: await layout(code, year, dir) });
      if (code === 'GBBC' && existsSync(join(dir, `GBBC_${year}_CBC.json`))) {
        console.log(`  CBC ${year}: campus files in GBBC/${yearDir}`);
        editions.push({
          code: 'CBC',
          year,
          meta: CATALOG.CBC,
          dir,
          campus: campus(code, year, dir),
          gbbc: editions.at(-1),
        });
      }
    }
  }

  const slugOf = (code, year) => `${CATALOG[code].seriesId}-${year}`;
  const events = [];
  const results = [];

  for (const ed of editions) {
    const slug = slugOf(ed.code, ed.year);
    const base = {
      id: slug,
      slug,
      seriesId: ed.meta.seriesId,
      year: ed.year,
      category: ed.meta.category,
      layoutType: ed.meta.layout,
      audience: ed.meta.audience,
      dataStage: 'final',
      image: {
        src: null,
        alt: `${ed.meta.name} ${ed.year}`,
        placeholder: { tone: tone[ed.meta.category] },
      },
      partners: [],
      ...(ed.meta.verify ? { nameNeedsVerification: true } : {}),
    };

    if (ed.parentOnly) {
      const subs = editions.filter(
        (e) => ed.meta.subEvents?.includes(e.code) && e.year === ed.year && e.data,
      );
      const start =
        subs
          .map((s) => s.data.start)
          .filter(Boolean)
          .sort()[0] ?? null;
      const end =
        subs
          .map((s) => s.data.end)
          .filter(Boolean)
          .sort()
          .at(-1) ?? null;
      events.push({
        ...base,
        name: `${ed.meta.name} ${ed.year}`,
        shortName: `${ed.meta.shortName} ${ed.year}`,
        tagline: subs.map((s) => s.meta.shortName).join(' · '),
        description: `${ed.meta.name} ${ed.year} has ${subs.length} counts, each with its own results: ${subs.map((s) => s.meta.name).join(' and ')}.`,
        startDate: start,
        endDate: end,
        stats: [],
        hasResults: false,
        scope: subs[0]?.data.scope ?? { level: 'state' },
        subEvents: subs.map((s) => ({
          slug: slugOf(s.code, s.year),
          name: s.meta.name,
          month: s.data.start ? MONTHS[Number(s.data.start.slice(5, 7)) - 1] : '',
        })),
        lastUpdated: subs
          .map((s) => s.data.asOf)
          .sort()
          .at(-1),
      });
      continue;
    }

    if (ed.campus) {
      const g = ed.gbbc.data;
      const c = ed.campus;
      const reporting = c.campuses.filter((x) => x.checklists);
      const kpis = [stat('campuses', c.campuses.length, 'outputs', c.asOf)];
      events.push({
        ...base,
        name: `${ed.meta.name} ${ed.year}`,
        shortName: `${ed.meta.shortName} ${ed.year}`,
        tagline: `Held with GBBC ${ed.year}`,
        description: `Held alongside the Great Backyard Bird Count ${ed.year}. ${fmtInt(c.campuses.length)} campuses took part.`,
        startDate: g.start,
        endDate: g.end,
        stats: kpis,
        hasResults: true,
        scope: { level: 'national' },
        lastUpdated: c.asOf,
      });
      results.push({
        slug,
        dataStage: 'final',
        asOf: c.asOf,
        source: 'outputs',
        kpis,
        previousYear: null,
        history: [],
        daily: [],
        regions: [],
        regionLevel: 'state',
        campuses: c.campuses,
        topSpecies: [],
        notes: [],
        notableSpecies: [],
        gallery: [],
        assets: c.assets,
        downloads: await c.downloads(),
        caveat:
          reporting.length !== c.campuses.length
            ? `${c.campuses.length - reporting.length} campuses have no checklist count in the outputs.`
            : undefined,
      });
      continue;
    }

    const d = ed.data;
    let { notes, notableSpecies } = d.results;
    let { start, end } = d;
    if (d.extraNotes) {
      const extra = await d.extraNotes(slug);
      if (extra.notes.length) notes = extra.notes;
      if (extra.notable.length) notableSpecies = extra.notable;
      if (extra.start && extra.start !== start)
        warn(
          `${ed.code} ${ed.year}: data.xlsx says ${extra.start}–${extra.end}, day-wise stats say ${start}–${end}; day-wise used`,
        );
    }
    // Earlier editions of the same series fill in the history for regional counts.
    const history =
      d.history.length > 1
        ? d.history
        : editions
            .filter((e) => e.code === ed.code && e.data)
            .flatMap((e) => e.data.history)
            .sort((a, b) => a.year - b.year);
    // Tile-level "vs last year" only when both years come from the same kind of
    // file. National/Himalayan history is overtime.json, whose current-year row
    // differs slightly from stats_overall.json, so those compare in the
    // year-wise table only.
    const previousYear =
      d.history.length > 1 ? null : (history.find((h) => h.year === ed.year - 1) ?? null);
    const parent = ed.meta.parent ? slugOf(ed.meta.parent, ed.year) : undefined;
    events.push({
      ...base,
      name: `${ed.meta.name} ${ed.year}`,
      shortName: `${ed.meta.shortName} ${ed.year}`,
      tagline: `${d.headline.days} day${d.headline.days === 1 ? '' : 's'} · ${d.headline.place}`,
      description: describe(d.headline),
      startDate: start,
      endDate: end,
      stats: d.results.kpis
        .filter((k) =>
          ['eBirders', 'checklists', 'species', 'districts', 'states', 'countries'].includes(k.key),
        )
        .slice(0, 4),
      scope: d.scope,
      hasResults: true,
      ...(parent ? { parentSlug: parent } : {}),
      lastUpdated: d.asOf,
    });
    participantsFor(slug, ed.code, ed.year);
    if (d.speciesTrend) speciesTrendsBySlug[slug] = d.speciesTrend;
    results.push({
      slug,
      dataStage: 'final',
      asOf: d.asOf,
      source: 'outputs',
      ...d.results,
      notes,
      notableSpecies,
      history,
      previousYear,
      campuses: [],
      gallery: [],
      ...(d.speciesTrend && { hasSpeciesTrend: true }),
    });
  }

  for (const e of events) if (!e.startDate) warn(`${e.slug}: no dates found in the outputs`);
  events.sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? ''));

  // Species across editions (names as written in the outputs).
  const species = new Map();
  for (const r of results) {
    for (const s of r.topSpecies) {
      const k = key(s.commonName);
      const entry = species.get(k) ?? {
        commonName: s.commonName,
        scientificName: s.scientificName,
        eventSlugs: [],
        frequencies: [],
      };
      if (!entry.scientificName && s.scientificName) entry.scientificName = s.scientificName;
      entry.eventSlugs.push(r.slug);
      if (s.frequency !== null) entry.frequencies.push(s.frequency);
      species.set(k, entry);
    }
  }
  const reference = await loadReference();
  const unmatched = [];
  const speciesList = [...species.entries()].map(([k, s]) => {
    const sci = s.scientificName || CSV_SCIENTIFIC.get(s.commonName) || '';
    const ref = classify(reference, s.commonName, sci);
    if (reference && !ref) unmatched.push(s.commonName);
    return {
      code: `sp-${k}`,
      commonName: s.commonName,
      scientificName: sci || ref?.scientificName || '',
      checklists: null,
      frequency: s.frequencies.length
        ? round(s.frequencies.reduce((a, b) => a + b, 0) / s.frequencies.length, 2)
        : null,
      eventSlugs: s.eventSlugs,
      ...(ref ? { status: ref.status } : {}),
    };
  });
  // Photographed species no count recorded: listed (no counts) so their
  // classification shows too. Names are the photo filenames.
  if (existsSync(PHOTO_DIR)) {
    const listed = new Set(speciesList.map((s) => key(s.commonName)));
    for (const file of readdirSync(PHOTO_DIR).filter((f) => /.(jpe?g|png|webp)$/i.test(f))) {
      const name = file.replace(/.[^.]+$/, '').trim();
      if (listed.has(key(name))) continue;
      const ref = classify(reference, name, '');
      if (reference && !ref) unmatched.push(`${name} (photo only)`);
      speciesList.push({
        code: `sp-${key(name)}`,
        commonName: name,
        scientificName: ref?.scientificName ?? '',
        checklists: null,
        frequency: null,
        eventSlugs: [],
        ...(ref ? { status: ref.status } : {}),
      });
    }
  }
  if (unmatched.length) {
    console.log(
      `  ${unmatched.length} species not in the reference (classification unavailable): ${unmatched.join(', ')}`,
    );
  }

  // Homepage: the longest real series and its latest edition's top species.
  const flagship = results
    .filter((r) => r.history.length)
    .sort((a, b) => b.history.length - a.history.length)[0];
  const flagshipEvent = events.find((e) => e.slug === flagship?.slug);
  const home = flagship
    ? {
        participationByYear: flagship.history
          .filter((h) => h.eBirders !== null)
          .map((h) => ({ year: h.year, eBirders: h.eBirders })),
        participationSource: {
          slug: flagship.slug,
          name: flagshipEvent.name.replace(/ \d{4}$/, ''),
        },
        topSpecies: flagship.topSpecies.slice(0, 5),
        topSpeciesSource: { slug: flagship.slug, name: flagshipEvent.name },
        asOf: flagship.asOf,
      }
    : { participationByYear: [], topSpecies: [], asOf: null };

  // eBird species codes (used for eBird, SoIB and Birds of the World links).
  for (const s of speciesList) {
    const code = ebirdCode(s.commonName, s.scientificName);
    if (code) s.ebirdCode = code;
  }
  const codeByName = new Map(speciesList.map((s) => [s.commonName, s.ebirdCode]));
  for (const r of results) {
    for (const s of r.topSpecies) {
      const code = codeByName.get(s.commonName) ?? ebirdCode(s.commonName, s.scientificName);
      if (code) s.ebirdCode = code;
    }
  }
  const noCode = speciesList.filter((s) => !s.ebirdCode).map((s) => s.commonName);
  if (noCode.length)
    console.log(`  ${noCode.length} species without an eBird code: ${noCode.join(', ')}`);

  const write = (file, value) => writeFileSync(join(DEST, file), JSON.stringify(value));
  write('events.json', events);
  for (const r of results) write(`results/${r.slug}.json`, r);
  // Participants' names, one file per event (loaded only by its own page).
  mkdirSync(join(DEST, 'participants'), { recursive: true });
  for (const [slug, p] of Object.entries(participantsBySlug)) write(`participants/${slug}.json`, p);
  // Species frequency over the years (loaded only by the chart that draws it).
  mkdirSync(join(DEST, 'species-trends'), { recursive: true });
  for (const [slug, t] of Object.entries(speciesTrendsBySlug))
    write(`species-trends/${slug}.json`, t);
  write('species.json', speciesList);
  write('home.json', home);
  write('files.json', [...served].sort());
  write('build-info.json', {
    generatedAt: new Date().toISOString(),
    source: 'outputs/outputs',
    editions: editions.map((e) => `${e.code}/${e.year}`),
    warnings,
    referenceFile: reference ? '/reference-data/02_SoIB_2026_main_v0.xlsx'.slice(1) : null,
    speciesUnmatched: unmatched,
  });

  console.log(
    `\nWrote ${events.length} events, ${results.length} results, ${speciesList.length} species, ${served.size} servable output files to ${relative(ROOT, DEST)}`,
  );
  if (warnings.length) console.log(`${warnings.length} warning(s) — see build-info.json`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
