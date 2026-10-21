/**
 * Maps raw source shapes (EPE DB rows, eBird API payloads, Google Sheet cells)
 * into the domain model in types.ts. Everything messy about real data is
 * handled here, so components never see it:
 *  - "*" or blank cells mean "to be added" → null
 *  - mojibake from mis-encoded CSV exports (â€™ → ’)
 *  - stray whitespace and duplicate rows
 *  - numbers with odd separators ("1,02", "20 874")
 */
import type { Campus, StatItem } from './types';
import { INDIA_STATES } from './reference/states';

// Order matters: the bare "â€" (mangled closing quote) must run last.
const MOJIBAKE: [RegExp, string][] = [
  [/â€™/g, '’'],
  [/â€˜/g, '‘'],
  [/â€œ/g, '“'],
  [/â€“/g, '–'],
  [/â€”/g, '—'],
  [/â€\u009d|â€/g, '”'],
  [/Ã©/g, 'é'],
  [/Ã¼/g, 'ü'],
  [/Â /g, ' '],
];

/** Repairs common UTF-8-read-as-Windows-1252 glitches and tidies whitespace. */
export function cleanText(value: string | null | undefined): string {
  if (!value) return '';
  let text = value;
  for (const [pattern, replacement] of MOJIBAKE) text = text.replace(pattern, replacement);
  return text.normalize('NFC').replace(/\s+/g, ' ').trim();
}

/** Text cell that may hold a placeholder. Returns null for "", "*", "-", "N/A". */
export function optionalText(value: string | null | undefined): string | null {
  const text = cleanText(value);
  return text === '' || /^(\*+|-|n\/?a|tbd|pending)$/i.test(text) ? null : text;
}

/** Parses a count cell. Placeholders and garbage become null, never NaN. */
export function parseCount(value: string | number | null | undefined): number | null {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
  const text = optionalText(value ?? '');
  if (text === null) return null;
  const digits = text.replace(/[,\s_]/g, '');
  if (!/^\d+$/.test(digits)) return null;
  return Number(digits);
}

const STATE_BY_NAME = new Map(
  INDIA_STATES.flatMap((s) => [
    [s.name.toLowerCase(), s.id],
    [s.name.toLowerCase().replace(' and ', ' & '), s.id],
  ]),
);

export function stateIdFromName(name: string | null | undefined): string | null {
  return STATE_BY_NAME.get(cleanText(name).toLowerCase()) ?? null;
}

export function slugify(text: string): string {
  return cleanText(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Google Sheet campus row (column names as in the campus registration sheet). */
export interface CampusSheetRow {
  'Campus Name': string;
  City: string;
  State: string;
  '# Total Species': string;
  '# eBirders': string;
  'Most Common Species Reported': string;
}

function completeness(c: Campus): number {
  return [c.species, c.eBirders, c.mostCommonSpecies].filter((v) => v !== null).length;
}

/**
 * Normalises campus rows and merges duplicates (same name and state after
 * cleaning), keeping the most complete record.
 */
export function normalizeCampusRows(rows: CampusSheetRow[]): Campus[] {
  const byKey = new Map<string, Campus>();
  for (const row of rows) {
    const name = cleanText(row['Campus Name']);
    const stateCode = stateIdFromName(row.State);
    if (!name || !stateCode) continue;
    const campus: Campus = {
      id: `${stateCode}-${slugify(name)}`,
      name,
      city: optionalText(row.City) ?? undefined,
      stateCode,
      species: parseCount(row['# Total Species']),
      eBirders: parseCount(row['# eBirders']),
      mostCommonSpecies: optionalText(row['Most Common Species Reported']),
    };
    const existing = byKey.get(campus.id);
    if (!existing || completeness(campus) > completeness(existing)) byKey.set(campus.id, campus);
  }
  return [...byKey.values()];
}

/** Coerces a loosely typed stat from any source into a StatItem. */
export function toStat(
  key: StatItem['key'],
  label: string,
  raw: string | number | null | undefined,
  meta: Pick<StatItem, 'source' | 'asOf'> = {},
): StatItem {
  const pending = typeof raw === 'string' && /^\*+$|pending/i.test(raw.trim());
  return { key, label, value: parseCount(raw), pending: pending || undefined, ...meta };
}
