import { describe, expect, it } from 'vitest';
import { BANNER_DIR, EVENT_BANNERS, UNUSED_BANNERS, eventBanner } from './eventBanners';

// Node APIs, typed loosely: this file is compiled with the browser tsconfig.
const fs = (await import('node:fs' as string)) as {
  existsSync: (file: string) => boolean;
  readdirSync: (dir: string) => string[];
  readFileSync: (file: string, encoding: 'utf8') => string;
};
const cwd = (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
const folder = `${cwd}/public/${BANNER_DIR}`;
const events = JSON.parse(fs.readFileSync(`${cwd}/public/data/bci/events.json`, 'utf8')) as {
  slug: string;
  seriesId: string;
  name: string;
}[];

describe('event banners', () => {
  it('every mapped banner has both files in the folder', () => {
    for (const { code } of Object.values(EVENT_BANNERS)) {
      expect(fs.existsSync(`${folder}/${code}_L.png`), `${code}_L.png`).toBe(true);
      expect(fs.existsSync(`${folder}/${code}_S.png`), `${code}_S.png`).toBe(true);
    }
  });

  it('every file in the folder is mapped or listed as unused', () => {
    const known = new Set<string>([
      ...Object.values(EVENT_BANNERS).map((b) => b.code),
      ...UNUSED_BANNERS,
    ]);
    const files = fs.readdirSync(folder).filter((f) => f.endsWith('.png'));
    expect(files).toHaveLength(26);
    for (const f of files) expect(known, f).toContain(f.replace(/_(L|S)\.png$/, ''));
  });

  it('every event has a banner (Campus Bird Count uses GBBC’s for now)', () => {
    const without = events.filter((e) => !eventBanner(e, 'S')).map((e) => e.slug);
    expect(without).toEqual([]);
    const code = (slug: string) =>
      eventBanner(
        events.find((e) => e.slug === slug)!,
        'L',
      )!
        .src.split('/')
        .pop();
    expect(code('onam-bird-count-2026')).toBe('OBC_L.png');
    expect(code('onam-bird-count-2025')).toBe('OBC_L.png');
    expect(code('hareli-bird-count-2026')).toBe('HaBC_L.png');
    expect(code('magh-bihu-bird-count-2026')).toBe('BBC_L.png');
    expect(code('bihu-bird-count-2026')).toBe('BBC_L.png');
    expect(code('gbbc-2026')).toBe('GBBC_L.png');
    expect(code('campus-bird-count-2026')).toBe('GBBC_L.png');
  });

  it('gives each size its own file, shape and alt text', () => {
    const onam = events.find((e) => e.slug === 'onam-bird-count-2026')!;
    expect(eventBanner(onam, 'S')).toMatchObject({
      src: '/images/event_banners/drive-Banners/OBC_S.png',
      width: 400,
      height: 300,
      aspect: 'aspect-[4/3]',
      alt: 'Onam Bird Count banner',
    });
    expect(eventBanner(onam, 'L')).toMatchObject({
      src: '/images/event_banners/drive-Banners/OBC_L.png',
      width: 900,
      height: 600,
      aspect: 'aspect-[3/2]',
    });
    expect(eventBanner({ seriesId: 'not-a-series', name: 'X' }, 'L')).toBeNull();
  });
});
