/**
 * Turns the rows of public/data/image-contributors.xlsx into clean records.
 * Runs at dev/build time (see build/speciesPhotosPlugin.ts); kept free of Node
 * and browser APIs so it can be unit-tested.
 */
export interface ContributorRecord {
  commonName: string;
  scientificName: string;
  /** Photographer name; empty when the sheet leaves it blank. */
  contributor: string;
}

/** Header match key: "contributor ", "COMMON.NAME", "Common name" → "contributor", "commonname". */
const headerKey = (value: unknown) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

/** Trims and collapses repeated spaces ("Ajay  Kumar" → "Ajay Kumar"). */
export const cleanText = (value: unknown) =>
  value == null ? '' : String(value).replace(/\s+/g, ' ').trim();

const COLUMNS = {
  commonName: ['commonname', 'species', 'speciesname'],
  scientificName: ['scientificname'],
  contributor: ['contributor', 'photographer', 'credit'],
} as const;

/**
 * Finds the header row and columns by name (ignoring case, spacing and
 * punctuation), then returns one record per row that has a common name.
 * Throws if the common-name or contributor column is missing.
 */
export function parseContributorSheet(rows: readonly (readonly unknown[])[]): ContributorRecord[] {
  const headerIndex = rows.findIndex((row) =>
    row.some((cell) => (COLUMNS.commonName as readonly string[]).includes(headerKey(cell))),
  );
  const header = (rows[headerIndex] ?? []).map(headerKey);
  const col = (names: readonly string[]) => header.findIndex((h) => names.includes(h));
  const common = col(COLUMNS.commonName);
  const scientific = col(COLUMNS.scientificName);
  const contributor = col(COLUMNS.contributor);
  if (common < 0 || contributor < 0) {
    throw new Error('Contributor sheet needs COMMON.NAME and contributor columns');
  }

  return rows
    .slice(headerIndex + 1)
    .map((row) => ({
      commonName: cleanText(row[common]),
      scientificName: scientific < 0 ? '' : cleanText(row[scientific]),
      contributor: cleanText(row[contributor]),
    }))
    .filter((r) => r.commonName);
}
