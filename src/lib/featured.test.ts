import { describe, expect, it } from 'vitest';
import { OUTPUT_EVENTS } from '@/test/outputsData';
import type { BCIEvent } from '@/api/types';
import { pickFeatured } from './featured';
import { compareByStatus, withStatus } from './status';

const at = (today: string, events: BCIEvent[] = OUTPUT_EVENTS) =>
  withStatus(events, today).sort(compareByStatus);

describe('pickFeatured (on the pipeline outputs)', () => {
  it('with every count finished, shows the three most recent', () => {
    const featured = pickFeatured(at('2026-10-01'));
    expect(featured).toHaveLength(3);
    expect(featured.every((e) => e.status === 'past')).toBe(true);
    expect(featured[0]?.slug).toBe('onam-bird-count-2026');
    expect(new Set(featured.map((e) => e.slug)).size).toBe(3);
  });

  it('skips sub-events in favour of their parent', () => {
    const featured = pickFeatured(at('2026-04-13'));
    expect(featured.some((e) => e.slug === 'bohag-bihu-bird-count-2026')).toBe(false);
  });

  it('puts an ongoing count first and the next upcoming one second', () => {
    // On 9 May 2026 Endemic Bird Day and HBC are on; Rajo (June) is next.
    const [a, b] = pickFeatured(at('2026-05-09'));
    expect(a?.status).toBe('ongoing');
    expect(a?.slug).toBe('endemic-bird-day-2026'); // more checklists than HBC
    expect(b?.slug).toBe('rajo-bird-count-2026');
  });
});
