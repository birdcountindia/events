import { cn } from '@/lib/cn';
import { pageItems } from '@/lib/pagination';
import { ChevronLeft, ChevronRight } from '@/components/icons';

interface PaginationProps {
  /** Current page, 1-based. */
  page: number;
  pages: number;
  onChange: (page: number) => void;
  /** Accessible name, e.g. "Species pages". */
  label: string;
  className?: string;
}

const box =
  'grid h-9 min-w-9 place-items-center sm:h-10 sm:min-w-10 border-2 border-line px-2 text-sm tabular transition-colors';

/** Previous · 1 … 4 5 6 … 28 · Next. Renders nothing for a single page. */
export function Pagination({ page, pages, onChange, label, className }: PaginationProps) {
  if (pages <= 1) return null;
  return (
    <nav aria-label={label} className={cn('flex justify-center', className)}>
      <ul className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
        <li>
          <button
            type="button"
            onClick={() => onChange(page - 1)}
            disabled={page === 1}
            className={cn(box, 'gap-1 bg-surface hover:bg-surface-2 disabled:opacity-40 sm:px-3')}
            aria-label="Previous page"
          >
            <span className="flex items-center gap-1">
              <ChevronLeft className="size-4" />
              <span className="hidden sm:inline">Previous</span>
            </span>
          </button>
        </li>
        {pageItems(page, pages).map((item, i) =>
          item === 'gap' ? (
            <li key={`gap-${i}`} aria-hidden className="px-0.5 text-muted sm:px-1">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  box,
                  item === page
                    ? 'bg-mustard font-bold text-on-accent'
                    : 'bg-surface hover:bg-surface-2',
                )}
              >
                {item}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            onClick={() => onChange(page + 1)}
            disabled={page === pages}
            className={cn(box, 'bg-surface hover:bg-surface-2 disabled:opacity-40 sm:px-3')}
            aria-label="Next page"
          >
            <span className="flex items-center gap-1">
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="size-4" />
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
