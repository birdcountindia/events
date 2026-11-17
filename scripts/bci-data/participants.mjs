/**
 * Participants' names per count edition, for the "Thank you, eBirders" section
 * on event pages.
 *
 * - National counts (GBBC, EBD, HBC): the R outputs' own "All participants"
 *   list (<CODE>_<YEAR>_stats_participants.json or _participants.json).
 * - Other editions: the distinct observers in the raw eBird records
 *   (<CODE>_<YEAR>_full_data.csv, which is not in git).
 *
 * Only names are kept: no eBird profile IDs and no checklist counts. They are
 * saved to reference-data/participants.json; `npm run data` publishes one
 * names file per event, leaving out anyone listed in
 * reference-data/participants-optout.txt.
 *
 * Run: npm run participants   (after new outputs arrive)
 */
import { createReadStream, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUTPUTS = join(ROOT, 'outputs', 'outputs');
const OUT = join(ROOT, 'reference-data', 'participants.json');

/** One CSV line into fields (quoted fields, doubled quotes). */
function split(line) {
  const out = [];
  let f = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') {
        f += '"';
        i++;
      } else if (c === '"') q = false;
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      out.push(f);
      f = '';
    } else f += c;
  }
  out.push(f);
  return out;
}

/** Observer ID → name, from the R outputs' "All participants" list. */
function fromOutputs(dir, code, year) {
  for (const file of [
    `${code}_${year}_stats_participants.json`,
    `${code}_${year}_participants.json`,
  ]) {
    const path = join(dir, file);
    if (!existsSync(path)) continue;
    const list = JSON.parse(readFileSync(path, 'utf8'))['All participants'];
    if (!Array.isArray(list)) continue;
    return {
      source: `outputs (${file})`,
      observers: new Map(list.map((r) => [r['OBSERVER.ID'], r['FULL.NAME']])),
    };
  }
  return null;
}

/** Observer ID → name, from the raw records. */
async function fromRaw(file) {
  const rl = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let col = null;
  const observers = new Map();
  for await (const line of rl) {
    const r = split(line);
    if (!col) {
      col = Object.fromEntries(r.map((h, i) => [h, i]));
      if (col['OBSERVER.ID'] === undefined || col['FULL.NAME'] === undefined) {
        throw new Error(`${file}: OBSERVER.ID or FULL.NAME column missing`);
      }
      continue;
    }
    observers.set(r[col['OBSERVER.ID']], r[col['FULL.NAME']]);
  }
  return { source: 'raw records (full_data.csv)', observers };
}

const tidy = (name) =>
  String(name ?? '')
    .replace(/\s+/g, ' ')
    .trim();

const result = {};
for (const code of readdirSync(OUTPUTS).sort()) {
  for (const year of readdirSync(join(OUTPUTS, code)).sort()) {
    const dir = join(OUTPUTS, code, year);
    const raw = join(dir, `${code}_${year}_full_data.csv`);
    const found = fromOutputs(dir, code, year) ?? (existsSync(raw) ? await fromRaw(raw) : null);
    if (!found) continue;
    const names = [...new Set([...found.observers.values()].map(tidy).filter(Boolean))].sort(
      (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }),
    );
    result[`${code}/${year}`] = { source: found.source, observers: found.observers.size, names };
    console.log(
      `${code}/${year}: ${found.observers.size} observers, ${names.length} names (${found.source})`,
    );
  }
}
writeFileSync(OUT, JSON.stringify(result, null, 1) + '\n');
console.log(
  `participants: ${Object.keys(result).length} editions → reference-data/participants.json`,
);
