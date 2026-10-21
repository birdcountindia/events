/**
 * Client-side exports built from the dashboard's data (the per-event files
 * themselves are the pipeline's outputs; see DownloadPanel). Generators
 * return null when there's nothing to export.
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

export interface DownloadFile {
  filename: string;
  mime: string;
  content: string;
}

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
