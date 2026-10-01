import { describe, expect, it } from 'vitest';
import { bucketFor, buildBuckets, HOME_DENSITY_BUCKETS } from './buckets';

describe('buildBuckets', () => {
  it('returns no classes for empty or zero data', () => {
    expect(buildBuckets([])).toEqual([]);
    expect(buildBuckets([0, null, Number.NaN])).toEqual([]);
  });

  it('builds increasing, non-overlapping classes', () => {
    const buckets = buildBuckets([3, 12, 40, 90, 150, 300, 800, 1200, 4000, 9000]);
    expect(buckets.length).toBeGreaterThan(1);
    expect(buckets.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < buckets.length; i++) {
      expect(buckets[i]!.min).toBe((buckets[i - 1]!.max ?? 0) + 1);
    }
    expect(buckets[buckets.length - 1]!.max).toBeNull();
  });

  it('collapses to a single class when values are uniform', () => {
    expect(buildBuckets([5, 5, 5])).toHaveLength(1);
  });
});

describe('bucketFor', () => {
  it('assigns values to classes and treats zero/null as no data', () => {
    expect(bucketFor(5, HOME_DENSITY_BUCKETS)?.index).toBe(0);
    expect(bucketFor(1000, HOME_DENSITY_BUCKETS)?.index).toBe(3);
    expect(bucketFor(1001, HOME_DENSITY_BUCKETS)?.index).toBe(4);
    expect(bucketFor(0, HOME_DENSITY_BUCKETS)).toBeNull();
    expect(bucketFor(null, HOME_DENSITY_BUCKETS)).toBeNull();
  });
});
