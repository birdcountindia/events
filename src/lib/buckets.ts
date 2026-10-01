import { formatNumber } from './format';

/** A legend class: values in [min, max] (max = null → open-ended). */
export interface Bucket {
  index: number; // 0 = lightest
  min: number;
  max: number | null;
  label: string;
}

function niceCeil(value: number): number {
  if (value <= 10) return Math.max(1, Math.ceil(value));
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const n = value / magnitude;
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => n <= s) ?? 10;
  return step * magnitude;
}

/**
 * Up to five sequential classes with "nice" boundaries, derived from quantiles
 * of the non-zero values. Small or uniform datasets get fewer classes.
 */
export function buildBuckets(values: (number | null | undefined)[], classes = 5): Bucket[] {
  const sorted = values
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0)
    .sort((a, b) => a - b);
  if (sorted.length === 0) return [];

  const thresholds: number[] = [];
  for (let i = 1; i < classes; i++) {
    const q = sorted[Math.floor((i / classes) * (sorted.length - 1))] ?? 0;
    const nice = niceCeil(q);
    if (
      nice > (thresholds[thresholds.length - 1] ?? 0) &&
      nice < (sorted[sorted.length - 1] ?? 0)
    ) {
      thresholds.push(nice);
    }
  }

  const buckets: Bucket[] = [];
  let min = 1;
  thresholds.forEach((t, i) => {
    buckets.push({ index: i, min, max: t, label: `${formatNumber(min)} – ${formatNumber(t)}` });
    min = t + 1;
  });
  buckets.push({ index: buckets.length, min, max: null, label: `${formatNumber(min)}+` });
  return buckets;
}

/** Fixed classes used on the home map, matching the mockup legend. */
export const HOME_DENSITY_BUCKETS: Bucket[] = [
  { index: 0, min: 1, max: 10, label: '1 – 10' },
  { index: 1, min: 11, max: 100, label: '11 – 100' },
  { index: 2, min: 101, max: 500, label: '101 – 500' },
  { index: 3, min: 501, max: 1000, label: '501 – 1,000' },
  { index: 4, min: 1001, max: null, label: '1,000+' },
];

/** Bucket for a value, or null for no data / zero. */
export function bucketFor(value: number | null | undefined, buckets: Bucket[]): Bucket | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return (
    buckets.find((b) => value >= b.min && (b.max === null || value <= b.max)) ??
    buckets[buckets.length - 1] ??
    null
  );
}
