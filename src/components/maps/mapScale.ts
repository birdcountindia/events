import type { Bucket } from '@/lib/buckets';

export type MapMetric = 'checklists' | 'species' | 'eBirders';

export const METRIC_LABEL: Record<MapMetric, string> = {
  checklists: 'checklists',
  species: 'species',
  eBirders: 'eBirders',
};

/** Fill for a bucket, spreading fewer classes across the 5-step ramp. No data → hatch. */
export function bucketFill(bucket: Bucket | null, total: number, hatchId: string): string {
  if (!bucket) return `url(#${hatchId})`;
  const step = total <= 1 ? 3 : Math.round((bucket.index / (total - 1)) * 4) + 1;
  return `var(--scale-${step})`;
}
