import type { BCIEvent, EventResults, OutputFile } from '@/api/types';
import { DownloadIcon } from '@/components/icons';
import { EmptyState } from '@/components/ui/EmptyState';

const VISUAL = new Set(['PNG', 'HTML']);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

function FileLink({ file }: { file: OutputFile }) {
  return (
    <li>
      <a
        href={file.href}
        download={file.filename}
        className="group flex h-full items-start gap-3 border-2 border-line bg-surface p-4 text-left shadow-brut-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-brut active:translate-y-0.5 active:shadow-none"
      >
        <span className="grid size-10 shrink-0 place-items-center border-2 border-line bg-mustard text-on-accent">
          <DownloadIcon className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-lg !leading-tight">{file.label}</span>
          <span className="block text-xs break-all text-muted">
            {file.format} · {formatBytes(file.bytes)} · {file.filename}
          </span>
        </span>
      </a>
    </li>
  );
}

/**
 * The event's published output files, exactly as produced by the analysis
 * pipeline. Raw eBird records and files naming observers are not published.
 */
export function DownloadPanel({
  event,
  results,
}: {
  event: BCIEvent;
  results: EventResults | null | undefined;
}) {
  const files = results?.downloads ?? [];
  if (files.length === 0) {
    return (
      <EmptyState compact title="No files to download">
        No output files are published for {event.name}.
      </EmptyState>
    );
  }
  const data = files.filter((f) => !VISUAL.has(f.format));
  const visuals = files.filter((f) => VISUAL.has(f.format));
  return (
    <div className="space-y-6">
      {[
        { title: 'Data files', list: data },
        { title: 'Maps and plots', list: visuals },
      ]
        .filter((g) => g.list.length > 0)
        .map((g) => (
          <div key={g.title}>
            <h3 className="mb-3 font-display text-lg">{g.title}</h3>
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {g.list.map((f) => (
                <FileLink key={f.href} file={f} />
              ))}
            </ul>
          </div>
        ))}
      <p className="text-xs text-muted">
        Files as produced by the Bird Count India analysis pipeline. Raw eBird records and lists of
        participants’ names are not published here.
      </p>
    </div>
  );
}
