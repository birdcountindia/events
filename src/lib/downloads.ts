/**
 * Client-side export generators. Each returns the file content, or null when
 * there's nothing to export (the UI then disables the button and explains why).
 */
import type { BCIEvent, EventResults } from '@/api/types';
import { DATA_STAGE_LABEL } from './eventPresentation';

type Cell = string | number | boolean | null | undefined;

/** RFC 4180 CSV: quotes cells containing comma, quote or newline; null → empty. */
export function toCsv(header: string[], rows: Cell[][]): string {
  const escape = (cell: Cell): string => {
    if (cell === null || cell === undefined) return '';
    const text = String(cell);
    // Guard against spreadsheet formula injection from user-supplied names.
    const safe = typeof cell === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return [header, ...rows].map((row) => row.map(escape).join(',')).join('\r\n') + '\r\n';
}

export type DownloadKind = 'summary' | 'timeline' | 'raw';

export interface DownloadFile {
  filename: string;
  mime: string;
  content: string;
}

export const DOWNLOAD_INFO: Record<
  DownloadKind,
  { title: string; description: string; format: string }
> = {
  summary: {
    title: 'Current summary',
    description: 'Headline numbers with their source and update time.',
    format: 'CSV',
  },
  timeline: {
    title: 'Full timeline',
    description: 'Year-by-year eBirders, checklists, species and districts.',
    format: 'CSV',
  },
  raw: {
    title: 'Raw data',
    description: 'Regional figures, species, campuses and notes as JSON.',
    format: 'JSON',
  },
};

export function summaryFile(
  event: BCIEvent,
  results: EventResults | null | undefined,
): DownloadFile | null {
  const kpis = results?.kpis ?? event.stats;
  if (!kpis.some((k) => k.value !== null)) return null;
  const stage = DATA_STAGE_LABEL[results?.dataStage ?? event.dataStage];
  const rows: Cell[][] = kpis.map((k) => [
    event.name,
    k.label,
    k.value,
    k.value === null ? (k.pending ? 'Pending' : 'Not available') : '',
    stage,
    k.source ?? results?.source ?? '',
    k.asOf ?? results?.asOf ?? '',
  ]);
  return {
    filename: `${event.slug}-summary.csv`,
    mime: 'text/csv;charset=utf-8',
    content: toCsv(['Event', 'Metric', 'Value', 'Note', 'Data stage', 'Source', 'As of'], rows),
  };
}

export function timelineFile(
  event: BCIEvent,
  results: EventResults | null | undefined,
): DownloadFile | null {
  const history = results?.history ?? [];
  if (history.length === 0) return null;
  const rows: Cell[][] = [...history]
    .sort((a, b) => a.year - b.year)
    .map((p) => [p.year, p.eBirders, p.checklists, p.species, p.districts ?? null]);
  return {
    filename: `${event.seriesId}-timeline.csv`,
    mime: 'text/csv;charset=utf-8',
    content: toCsv(['Year', 'eBirders', 'Checklists', 'Species', 'Districts'], rows),
  };
}

export function rawFile(
  event: BCIEvent,
  results: EventResults | null | undefined,
): DownloadFile | null {
  if (
    !results ||
    (results.regions.length === 0 &&
      results.topSpecies.length === 0 &&
      results.campuses.length === 0)
  ) {
    return null;
  }
  const payload = {
    event: {
      slug: event.slug,
      name: event.name,
      startDate: event.startDate,
      endDate: event.endDate,
      dataStage: results.dataStage,
    },
    asOf: results.asOf,
    source: results.source,
    caveat: results.caveat ?? null,
    kpis: results.kpis,
    regionLevel: results.regionLevel,
    regions: results.regions,
    species: results.topSpecies.map(({ image: _image, ...s }) => s),
    campuses: results.campuses,
    notes: results.notes,
  };
  return {
    filename: `${event.slug}-raw.json`,
    mime: 'application/json',
    content: JSON.stringify(payload, null, 2),
  };
}

export const GENERATORS: Record<DownloadKind, typeof summaryFile> = {
  summary: summaryFile,
  timeline: timelineFile,
  raw: rawFile,
};

/** Triggers a browser download. BOM added to CSV so Excel reads UTF-8 names correctly. */
export function saveFile(file: DownloadFile): void {
  const content = file.mime.startsWith('text/csv')
    ? `${String.fromCharCode(0xfeff)}${file.content}`
    : file.content;
  const url = URL.createObjectURL(new Blob([content], { type: file.mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = file.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const RAW_HEADER = [
  'Event',
  'Slug',
  'Category',
  'Start date',
  'End date',
  'Data stage',
  'Region level',
  'Region ID',
  'Region',
  'Checklists',
  'Species',
  'eBirders',
];

/**
 * Raw data for every event as one CSV: a row per event and region. Events
 * without a regional breakdown get a single event-level row using their
 * headline figures, so nothing is silently dropped.
 */
export function allEventsRawFile(
  events: BCIEvent[],
  resultsBySlug: Map<string, EventResults | null>,
): DownloadFile | null {
  if (events.length === 0) return null;
  const stat = (e: BCIEvent, key: string) => e.stats.find((s) => s.key === key)?.value ?? null;
  const rows: Cell[][] = [];
  for (const e of events) {
    const base = [
      e.name,
      e.slug,
      e.category,
      e.startDate,
      e.endDate,
      DATA_STAGE_LABEL[e.dataStage],
    ];
    const results = resultsBySlug.get(e.slug);
    if (results && results.regions.length > 0) {
      for (const r of results.regions) {
        rows.push([
          ...base,
          results.regionLevel,
          r.id,
          r.name,
          r.checklists,
          r.species,
          r.eBirders,
        ]);
      }
    } else {
      rows.push([
        ...base,
        'event',
        '',
        '',
        stat(e, 'checklists'),
        stat(e, 'species'),
        stat(e, 'eBirders'),
      ]);
    }
  }
  return {
    filename: 'bci-raw-data.csv',
    mime: 'text/csv;charset=utf-8',
    content: toCsv(RAW_HEADER, rows),
  };
}
