// Types for eventPhotos.mjs, so the unit tests (TypeScript) can import it.
import type { EventPhoto } from '../../src/api/types';

export interface AssetDetails {
  commonName: string | null;
  scientificName: string | null;
  photographer: string | null;
  location: string | null;
  date: string | null;
  width?: number | null;
  height?: number | null;
}

export const RESULTS_DIR: string;
export const CSV_NAME: string;
export const INPUT_COLUMNS: string[];
export const CACHE_PATH: string;
export const OUT_PATH: string;
export function ML_PAGE(id: number): string;
export function ML_EMBED(id: number): string;
export function ML_IMAGE(id: number, width: number): string;
export const DETAIL_COLUMNS: string[];
export function csvLine(fields: unknown[]): string;
export function parseCsv(text: string): string[][];
export function parseAssetId(value: unknown): number | null;
export function parseAssetMeta(html: string): AssetDetails | null;
export function jpegSize(buf: Uint8Array): { width: number; height: number } | null;
export function licenseUrl(license: string | null | undefined): string | null;
export function buildEventPhotos(
  csvText: string,
  lookup: (id: number) => Promise<AssetDetails | null> | AssetDetails | null,
  options?: {
    event?: string | null;
    knownEvents?: Set<string> | null;
    scientificFor?: ((commonName: string | null) => string | null) | null;
  },
): Promise<{ events: Record<string, EventPhoto[]>; warnings: string[]; csv: string }>;
