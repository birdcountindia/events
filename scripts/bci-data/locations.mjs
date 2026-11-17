/**
 * Locations per count edition, from the raw eBird records the R pipeline
 * writes next to its outputs (outputs/outputs/<CODE>/<YEAR>/<CODE>_<YEAR>_full_data.csv).
 *
 * The national outputs (GBBC, EBD, WBD, HBC) state "locations"; the regional
 * ones don't. Counting distinct LOCALITY.ID over all checklists in the raw
 * records reproduces the national figures (EBD 1,798, WBD 2,214, HBC 795
 * exactly; GBBC 12,815 vs 12,814), so the same count is used for the regional
 * editions. Alongside it the script saves figures the build cross-checks
 * against that edition's R outputs before using the count: observers, and
 * complete checklists (ALL.SPECIES.REPORTED = TRUE, which is what the regional
 * outputs call "checklists").
 *
 * The raw CSVs are large and not in git, so the counts are saved to
 * reference-data/event-locations.json, which the build reads.
 *
 * Run: npm run locations   (after new outputs arrive)
 */
import { createReadStream, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUTPUTS = join(ROOT, 'outputs', 'outputs');
const OUT = join(ROOT, 'reference-data', 'event-locations.json');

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

async function count(file) {
  const rl = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let col = null;
  const localities = new Set();
  const checklists = new Set();
  const complete = new Set();
  const observers = new Set();
  for await (const line of rl) {
    const r = split(line);
    if (!col) {
      col = Object.fromEntries(r.map((h, i) => [h, i]));
      for (const need of [
        'LOCALITY.ID',
        'SAMPLING.EVENT.IDENTIFIER',
        'ALL.SPECIES.REPORTED',
        'OBSERVER.ID',
      ]) {
        if (col[need] === undefined) throw new Error(`${file}: column ${need} missing`);
      }
      continue;
    }
    const list = r[col['SAMPLING.EVENT.IDENTIFIER']];
    localities.add(r[col['LOCALITY.ID']]);
    checklists.add(list);
    if (r[col['ALL.SPECIES.REPORTED']] === 'TRUE') complete.add(list);
    observers.add(r[col['OBSERVER.ID']]);
  }
  return {
    locations: localities.size,
    checklists: checklists.size,
    completeChecklists: complete.size,
    observers: observers.size,
  };
}

const result = {};
for (const code of readdirSync(OUTPUTS).sort()) {
  const codeDir = join(OUTPUTS, code);
  for (const year of readdirSync(codeDir).sort()) {
    const file = join(codeDir, year, `${code}_${year}_full_data.csv`);
    if (!existsSync(file)) continue;
    result[`${code}/${year}`] = await count(file);
    console.log(`${code}/${year}`, result[`${code}/${year}`]);
  }
}
writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(
  `locations: ${Object.keys(result).length} editions → reference-data/event-locations.json`,
);
