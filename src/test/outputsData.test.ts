/**
 * Cross-checks public/data/bci (built by `npm run data`) against the original
 * R outputs in outputs/outputs. Fails if the dashboard data drifts from the
 * source, or if a file with personal data is published.
 */
import { describe, expect, it } from 'vitest';
import { OUTPUT_EVENTS, outputResults } from './outputsData';

const fs = (await import('node:fs' as string)) as {
  readFileSync: (file: string, encoding: 'utf8') => string;
  readdirSync: (dir: string) => string[];
  existsSync: (file: string) => boolean;
};
const cwd = (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
const src = <T>(rel: string): T =>
  JSON.parse(fs.readFileSync(`${cwd}/outputs/outputs/${rel}`, 'utf8')) as T;
const kpi = (slug: string, key: string) =>
  outputResults(slug).kpis.find((k) => k.key === key)?.value;

type Totals = { TOTAL: string; 'ALL.DAYS': number }[];
const REGIONAL: [string, string, string][] = [
  ['onam-bird-count-2026', 'OBC', '2026'],
  ['onam-bird-count-2025', 'OBC', '2025'],
  ['pongal-bird-count-2026', 'PBC', '2026'],
  ['pongal-bird-count-2025', 'PBC', '2025'],
  ['rajo-bird-count-2026', 'RBC', '2026'],
  ['rajo-bird-count-2025', 'RBC', '2025'],
  ['hareli-bird-count-2026', 'HaBC', '2026'],
  ['poila-baishakh-bird-count-2026', 'PBBC', '2026'],
  ['tokhu-emong-bird-count-2025', 'TEBC', '2025'],
  ['uttarakhand-bird-count-2025', 'UBC', '2025'],
  ['magh-bihu-bird-count-2026', 'BiBC_Magh', '2026'],
  ['bohag-bihu-bird-count-2026', 'BiBC_Bohag', '2026'],
];

describe('dashboard data matches the R outputs', () => {
  it.each(REGIONAL)('%s: totals from %s_%s_stats.json', (slug, code, year) => {
    const totals = src<Record<string, Totals>>(`${code}/${year}/${code}_${year}_stats.json`)[
      'Participation (overall)'
    ]!;
    const all = (t: string) => totals.find((r) => r.TOTAL === t)?.['ALL.DAYS'];
    expect(kpi(slug, 'eBirders')).toBe(all('OBSERVERS'));
    expect(kpi(slug, 'checklists')).toBe(all('CHECKLISTS'));
    expect(kpi(slug, 'species')).toBe(all('SPECIES'));
  });

  it.each([
    ['gbbc-2026', 'GBBC', '2026'],
    ['endemic-bird-day-2026', 'EBD', '2026'],
    ['wild-bird-day-2025', 'WBD', '2025'],
    ['himalayan-bird-count-2026', 'HBC', '2026'],
  ])('%s: overall stats from %s_%s_stats_overall.json', (slug, code, year) => {
    const rows = src<{ 'Overall stats': { 'Number of': string; Values: number }[] }>(
      `${code}/${year}/${code}_${year}_stats_overall.json`,
    )['Overall stats'];
    const v = (n: string) => rows.find((r) => r['Number of'] === n)?.Values;
    expect(kpi(slug, 'eBirders')).toBe(v('eBirders'));
    expect(kpi(slug, 'checklists')).toBe(v('lists (all types)'));
    expect(kpi(slug, 'species')).toBe(v('species'));
    expect(kpi(slug, 'observations')).toBe(v('observations'));
  });

  it('GBBC state figures come from Stats per state', () => {
    const kerala = outputResults('gbbc-2026').regions.find((r) => r.name === 'Kerala');
    expect(kerala).toMatchObject({ checklists: 13057, species: 354, eBirders: 723 });
  });

  it('Campus Bird Count lists every campus in GBBC_2026_CBC.json', () => {
    const campuses = src<{ 'Campus stats': unknown[] }>('GBBC/2026/GBBC_2026_CBC.json')[
      'Campus stats'
    ];
    expect(outputResults('campus-bird-count-2026').campuses).toHaveLength(campuses.length);
  });

  it('only event folders present in outputs/outputs are listed', () => {
    const folders = fs.readdirSync(`${cwd}/outputs/outputs`);
    const codes = new Set(
      OUTPUT_EVENTS.map((e) => e.slug).filter((s) => !s.startsWith('campus-bird-count')),
    );
    // 17 result editions + the Bihu festival page = 18 events, all from those folders.
    expect(folders.sort()).toEqual(
      [
        'BiBC',
        'BiBC_Bohag',
        'BiBC_Magh',
        'EBD',
        'GBBC',
        'HBC',
        'HaBC',
        'OBC',
        'PBBC',
        'PBC',
        'RBC',
        'TEBC',
        'UBC',
        'WBD',
      ].sort(),
    );
    expect(OUTPUT_EVENTS).toHaveLength(18);
    expect(codes.size).toBe(17);
  });

  it('no value is invented: every edition is final and dated from the outputs', () => {
    for (const e of OUTPUT_EVENTS) {
      expect(e.dataStage).toBe('final');
      expect(e.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('never publishes raw data or files naming observers', () => {
    const files = JSON.parse(
      fs.readFileSync(`${cwd}/public/data/bci/files.json`, 'utf8'),
    ) as string[];
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      expect(f).not.toMatch(/full_data|participants/);
      if (/\.(json|html|txt)$/.test(f)) {
        expect(fs.readFileSync(`${cwd}/outputs/outputs/${f}`, 'utf8')).not.toMatch(
          /FULL\.NAME|OBSERVER\.ID|obsr\d/,
        );
      }
    }
  });

  it('no committed output file carries eBird observer IDs', async () => {
    // Names may be committed (they're public on the site); observer IDs may not.
    // Checks what git tracks, so the git-ignored participant lists on disk don't count.
    const { execFileSync } = (await import('node:child_process' as string)) as {
      execFileSync: (cmd: string, args: string[], opts: { cwd: string; encoding: 'utf8' }) => string;
    };
    const { default: readWorkbook } = (await import('read-excel-file/node' as string)) as {
      default: (file: string) => Promise<{ data: unknown[][] }[]>;
    };
    const tracked = execFileSync('git', ['ls-files', 'outputs/outputs'], { cwd, encoding: 'utf8' })
      .split('\n')
      .filter(Boolean);
    expect(tracked.length).toBeGreaterThan(0);
    const withIds: string[] = [];
    for (const f of tracked) {
      if (/\.(json|html|txt|csv)$/i.test(f)) {
        if (/OBSERVER\.ID|\bobsr\d+/.test(fs.readFileSync(`${cwd}/${f}`, 'utf8'))) withIds.push(f);
      } else if (/\.xlsx$/i.test(f)) {
        const sheets = await readWorkbook(`${cwd}/${f}`);
        if (sheets.some((s) => (s.data[0] ?? []).some((h) => String(h) === 'OBSERVER.ID')))
          withIds.push(f);
      }
    }
    expect(withIds).toEqual([]);
  }, 60_000);

  it('each download points at a file in its own folder', () => {
    for (const e of OUTPUT_EVENTS.filter((x) => x.hasResults !== false)) {
      for (const d of outputResults(e.slug).downloads) {
        expect(d.href).toMatch(new RegExp(`/outputs/outputs/[^/]+/${e.year}/`));
        expect(fs.existsSync(`${cwd}${decodeURIComponent(d.href)}`)).toBe(true);
      }
    }
  });

  it('species classifications are copied exactly from the SoIB reference sheet', async () => {
    const readSheets = (await import('read-excel-file/node' as string)).default as (
      f: string,
    ) => Promise<{ sheet: string; data: unknown[][] }[]>;
    const india = (await readSheets(`${cwd}/reference-data/02_SoIB_2026_main_v0.xlsx`)).find(
      (x) => x.sheet === 'India',
    )!;
    const [header, ...rows] = india.data as string[][];
    const col = (n: string) => header!.indexOf(n);
    const byName = new Map(rows.map((r) => [r[col('eBird.English.Name.2025')], r]));
    const species = JSON.parse(fs.readFileSync(`${cwd}/public/data/bci/species.json`, 'utf8')) as {
      commonName: string;
      eventSlugs: string[];
      status?: Record<string, unknown>;
    }[];
    const recorded = species.filter((s) => s.eventSlugs.length);
    expect(recorded.filter((s) => s.status)).toHaveLength(1145);
    // Not on the India checklist: left unclassified, not guessed.
    expect(
      recorded
        .filter((s) => !s.status)
        .map((s) => s.commonName)
        .sort(),
    ).toEqual(['Black-tailed Gull', 'Spiny Babbler']);
    for (const s of species.filter((x) => x.status)) {
      const r = byName.get(s.commonName)!;
      expect(r, s.commonName).toBeDefined();
      expect(s.status!.iucn).toBe(r[col('IUCN Category')] ?? null);
      expect(s.status!.soib).toBe(r[col('SoIB 2023 Priority Status')] ?? null);
      expect(s.status!.migratory).toBe(r[col('Migratory Status within India')] ?? null);
      expect(s.status!.endemicToIndia).toBe(String(r[col('Endemic to India')]) === 'true');
    }
  });
});

describe('locations counted from the raw records', () => {
  const counts = JSON.parse(
    fs.readFileSync(`${cwd}/reference-data/event-locations.json`, 'utf8'),
  ) as Record<string, { locations: number; completeChecklists: number; observers: number }>;

  it('reproduce the national outputs’ own locations figures', () => {
    expect(counts['EBD/2026']!.locations).toBe(kpi('endemic-bird-day-2026', 'locations'));
    expect(counts['WBD/2025']!.locations).toBe(kpi('wild-bird-day-2025', 'locations'));
    expect(counts['HBC/2026']!.locations).toBe(kpi('himalayan-bird-count-2026', 'locations'));
  });

  it.each(REGIONAL)(
    '%s: locations shown only where the raw records match the outputs',
    (slug, code, year) => {
      const c = counts[`${code}/${year}`]!;
      expect(c.completeChecklists).toBe(kpi(slug, 'checklists'));
      expect(c.observers).toBe(kpi(slug, 'eBirders'));
      expect(kpi(slug, 'locations')).toBe(c.locations);
    },
  );
});
