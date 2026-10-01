/**
 * Google Sheets source — STUB.
 *
 * Coordinators keep some per-event data in Google Sheets: registered campuses,
 * walk locations, organiser notes and photo picks.
 *
 * ⚠️ This must run in the backend/serverless layer, not in the browser. Use a
 * Google service account (JSON key) stored as a backend secret, and share each
 * sheet with that account as a viewer. Never ship the key, or an API key with
 * Sheets scope, in the frontend bundle.
 *
 * Endpoint: GET https://sheets.googleapis.com/v4/spreadsheets/{id}/values/{range}
 * Response:  { range, majorDimension: "ROWS", values: string[][] }
 */
import type { Campus } from '../types';
import { cleanText, normalizeCampusRows, type CampusSheetRow } from '../normalize';

export interface SheetValuesResponse {
  range: string;
  majorDimension: 'ROWS';
  values?: string[][];
}

/** Turns a values grid (first row = headers) into keyed row objects. */
export function rowsToObjects(response: SheetValuesResponse): Record<string, string>[] {
  const [header, ...rows] = response.values ?? [];
  if (!header) return [];
  const keys = header.map((h) => cleanText(h));
  return rows
    .filter((row) => row.some((cell) => cleanText(cell) !== ''))
    .map((row) => Object.fromEntries(keys.map((key, i) => [key, row[i] ?? ''])));
}

/** The campus registration sheet ("Campuses" tab) → domain campuses. */
export function mapCampusSheet(response: SheetValuesResponse): Campus[] {
  return normalizeCampusRows(rowsToObjects(response) as unknown as CampusSheetRow[]);
}

// TODO(backend): implement fetchSheet(spreadsheetId, range) with the service
// account, and cache responses (sheets change rarely during an event).
