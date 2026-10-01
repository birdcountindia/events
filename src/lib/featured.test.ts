import { describe, expect, it } from 'vitest';
import { MOCK_EVENTS } from '@/mocks/events';
import { pickFeatured } from './featured';
import { compareByStatus, withStatus } from './status';

const at = (today: string) => withStatus(MOCK_EVENTS, today).sort(compareByStatus);

describe('pickFeatured', () => {
  it('picks one ongoing, the next upcoming and the latest completed event', () => {
    const [a, b, c] = pickFeatured(at('2026-10-01'));
    expect(a?.status).toBe('ongoing');
    expect(b?.slug).toBe('wild-bird-day-2026');
    expect(c?.status).toBe('past');
    expect(c?.slug).toBe('onam-bird-count-2026');
  });

  it('skips sub-events in favour of their parent', () => {
    const featured = pickFeatured(at('2026-10-01'));
    expect(featured.some((e) => e.slug === 'kati-bihu-2026')).toBe(false);
  });

  it('fills empty slots when nothing is upcoming', () => {
    const featured = pickFeatured(at('2027-06-01'));
    expect(featured).toHaveLength(3);
    expect(featured.every((e) => e.status === 'past')).toBe(true);
    expect(new Set(featured.map((e) => e.slug)).size).toBe(3);
  });
});
