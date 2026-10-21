import type { OrganizerNote } from '@/api/types';
import { formatDate } from '@/lib/format';
import { ClipboardIcon } from '@/components/icons';
import { EmptyState } from '@/components/ui/EmptyState';
import { Tape } from '@/components/collage/Tape';

/** Organizer notes / summaries, styled as pinned field notes. */
export function OrganizerNotes({ notes }: { notes: OrganizerNote[] }) {
  if (notes.length === 0) {
    return (
      <EmptyState compact title="No notes yet">
        Organisers haven’t shared a summary for this count yet.
      </EmptyState>
    );
  }
  const sorted = [...notes].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  return (
    <ol className="space-y-5">
      {sorted.map((n, i) => (
        <li key={n.id}>
          <article className="relative border-2 border-line bg-surface p-5 shadow-brut-sm">
            {i === 0 && <Tape className="-top-3 left-6" rotate={-3} />}
            <header className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <ClipboardIcon className="size-4 text-ink" />
              <span className="font-semibold text-ink">{n.author}</span>
              {n.role && <span>{n.role}</span>}
              {n.date && <time dateTime={n.date}>{formatDate(n.date)}</time>}
            </header>
            {n.title && <h3 className="mb-1.5 font-display text-xl">{n.title}</h3>}
            {n.body.split(/\n\s*\n/).map((paragraph, j) => (
              <p key={j} className="leading-relaxed break-words [&+p]:mt-3">
                {paragraph}
              </p>
            ))}
          </article>
        </li>
      ))}
    </ol>
  );
}
