import { describe, expect, it } from 'vitest';
import { mockAdapter } from './mockAdapter';
import { deriveStatus } from '@/lib/status';

const REFERENCE_DATE = '2026-10-01';

describe('mock catalogue', () => {
  it('has at least 10 events covering every layout type', async () => {
    const events = await mockAdapter.listEvents();
    expect(events.length).toBeGreaterThanOrEqual(10);
    const layouts = new Set(events.map((e) => e.layoutType));
    expect(layouts).toEqual(
      new Set([
        'national-state-map',
        'multi-country',
        'state-district-map',
        'parent-with-subevents',
      ]),
    );
  });

  it('has unique slugs and valid date ranges', async () => {
    const events = await mockAdapter.listEvents();
    expect(new Set(events.map((e) => e.slug)).size).toBe(events.length);
    for (const e of events) {
      expect(e.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.endDate >= e.startDate).toBe(true);
    }
  });

  it('contains ongoing, upcoming and completed events on the reference date', async () => {
    const events = await mockAdapter.listEvents();
    const statuses = new Set(
      events.map((e) => deriveStatus(e.startDate, e.endDate, REFERENCE_DATE)),
    );
    expect(statuses).toEqual(new Set(['ongoing', 'upcoming', 'past']));
  });

  it('covers every data stage', async () => {
    const events = await mockAdapter.listEvents();
    expect(new Set(events.map((e) => e.dataStage))).toEqual(
      new Set(['none', 'live', 'preliminary', 'final']),
    );
  });

  it('links sub-events to their parent', async () => {
    const events = await mockAdapter.listEvents();
    const bihu = events.find((e) => e.slug === 'bihu-bird-count-2026');
    expect(bihu?.subEvents).toHaveLength(3);
    for (const sub of bihu?.subEvents ?? []) {
      expect(events.find((e) => e.slug === sub.slug)?.parentSlug).toBe('bihu-bird-count-2026');
    }
  });

  it('returns null for unknown slugs', async () => {
    expect(await mockAdapter.getEvent('no-such-event')).toBeNull();
    expect(await mockAdapter.getEventResults('no-such-event')).toBeNull();
  });
});

describe('mock results', () => {
  it('never contains NaN values in regional figures', async () => {
    const events = await mockAdapter.listEvents();
    for (const event of events) {
      const results = await mockAdapter.getEventResults(event.slug);
      for (const r of results?.regions ?? []) {
        for (const v of [r.checklists, r.species, r.eBirders]) {
          expect(v === null || Number.isFinite(v)).toBe(true);
        }
      }
    }
  });

  it('has no regional data for events without checklists', async () => {
    const wbd = await mockAdapter.getEventResults('wild-bird-day-2026');
    expect(wbd?.regions).toEqual([]);
    expect(wbd?.topSpecies).toEqual([]);
  });

  it('normalises and de-duplicates the campus sheet', async () => {
    const cbc = await mockAdapter.getEventResults('campus-bird-count-2026');
    const campuses = cbc?.campuses ?? [];
    expect(campuses.length).toBeGreaterThan(400);
    expect(new Set(campuses.map((c) => c.id)).size).toBe(campuses.length);
    expect(campuses.some((c) => c.name.includes('â€'))).toBe(false);
  });

  it('uses Kerala districts for the Onam count', async () => {
    const onam = await mockAdapter.getEventResults('onam-bird-count-2026');
    expect(onam?.regionLevel).toBe('district');
    expect(onam?.regions).toHaveLength(14);
  });

  it('builds a home summary with totals and five top species', async () => {
    const summary = await mockAdapter.getHomeSummary();
    expect(summary.totals.events).toBeGreaterThanOrEqual(10);
    expect(summary.totals.checklists).toBeGreaterThan(0);
    expect(summary.topSpecies).toHaveLength(5);
    expect(summary.participationByYear.length).toBeGreaterThanOrEqual(5);
  });
});
