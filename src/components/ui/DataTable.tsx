import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { matchesQuery } from '@/api/client';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, SortIcon } from '@/components/icons';
import { SearchInput } from './SearchInput';
import { Select } from './Select';

export interface Column<T> {
  key: string;
  header: string;
  /** Value used for sorting and searching. */
  value: (row: T) => string | number | null | undefined;
  render?: (row: T) => ReactNode;
  align?: 'left' | 'right';
  sortable?: boolean;
  /** Row header cell (first column, usually the name). */
  rowHeader?: boolean;
  /** Hidden on phones, so the table fits the screen without scrolling sideways. */
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  caption: string;
  searchLabel?: string;
  initialSort?: { key: string; dir: 'asc' | 'desc' };
  pageSizes?: number[];
  emptyMessage?: string;
  toolbar?: ReactNode;
}

/** Search + sort + paginate, for tables up to a few thousand rows. Nulls always sort last. */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  caption,
  searchLabel = 'Search table',
  initialSort,
  pageSizes = [10, 25, 50],
  emptyMessage = 'No rows match your search.',
  toolbar,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(initialSort ?? null);
  const [pageSize, setPageSize] = useState(pageSizes[0] ?? 10);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    // Text columns are searchable; detect them from a sample (cells may be null).
    const sample = rows.slice(0, 50);
    const searchable = columns.filter((c) => sample.some((r) => typeof c.value(r) === 'string'));
    const hits = query.trim()
      ? rows.filter((r) => matchesQuery(query, ...searchable.map((c) => String(c.value(r) ?? ''))))
      : rows;
    if (!sort) return hits;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return hits;
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...hits].sort((a, b) => {
      const va = col.value(a);
      const vb = col.value(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb), 'en-IN', { sensitivity: 'base' }) * dir;
    });
  }, [rows, columns, query, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize);

  const toggleSort = (key: string) => {
    setPage(0);
    setSort((s) =>
      s?.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' },
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SearchInput
          label={searchLabel}
          placeholder={`${searchLabel}…`}
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(0);
          }}
          onClear={() => setQuery('')}
          size="sm"
          className="w-full sm:w-72"
        />
        <div className="flex flex-wrap items-end gap-3">
          {toolbar}
          <Select
            label="Rows per page"
            className="w-32"
            value={String(pageSize)}
            options={pageSizes.map((n) => ({ value: String(n), label: `${n} rows` }))}
            onChange={(v) => {
              setPageSize(Number(v));
              setPage(0);
            }}
          />
        </div>
      </div>

      <div className="overflow-x-auto border-2 border-line">
        <table className="w-full text-sm tabular">
          <caption className="sr-only">
            {caption}. {filtered.length} rows
            {sort
              ? `, sorted by ${columns.find((c) => c.key === sort.key)?.header} ${sort.dir === 'asc' ? 'ascending' : 'descending'}`
              : ''}
            .
          </caption>
          <thead className="bg-surface-2 text-xs uppercase">
            <tr>
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={
                      active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                    className={cn(
                      'px-2 py-2.5 font-bold whitespace-nowrap max-sm:text-[0.65rem] sm:px-3',
                      c.align === 'right' ? 'text-right' : 'text-left',
                      c.hideOnMobile && 'hidden sm:table-cell',
                    )}
                  >
                    {c.sortable === false ? (
                      c.header
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleSort(c.key)}
                        className={cn(
                          'inline-flex items-center gap-1 uppercase',
                          c.align === 'right' && 'flex-row-reverse',
                        )}
                      >
                        {c.header}
                        {active ? (
                          sort.dir === 'asc' ? (
                            <ArrowUp className="size-3.5" />
                          ) : (
                            <ArrowDown className="size-3.5" />
                          )
                        ) : (
                          // The faint "sortable" icon is left out on phones to save width.
                          <SortIcon className="size-3.5 opacity-40 max-sm:hidden" />
                        )}
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="bg-surface">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-8 text-center text-muted">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={rowKey(row)} className="border-t border-hairline hover:bg-surface-2">
                  {columns.map((c) => {
                    const content = c.render ? c.render(row) : (c.value(row) ?? '–');
                    const cls = cn(
                      'px-2 py-2 sm:px-3',
                      c.align === 'right' ? 'text-right' : 'text-left',
                      c.hideOnMobile && 'hidden sm:table-cell',
                    );
                    return c.rowHeader ? (
                      <th
                        key={c.key}
                        scope="row"
                        className={cn(cls, 'max-w-[26rem] font-medium [overflow-wrap:anywhere]')}
                      >
                        {content}
                      </th>
                    ) : (
                      <td key={c.key} className={cls}>
                        {content}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <nav
        aria-label="Table pages"
        className="flex flex-wrap items-center justify-between gap-3 text-sm"
      >
        <p className="text-muted">
          {filtered.length === 0
            ? 'No rows'
            : `Showing ${current * pageSize + 1}–${Math.min(filtered.length, (current + 1) * pageSize)} of ${filtered.length.toLocaleString('en-IN')}`}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage(current - 1)}
            disabled={current === 0}
            className="grid size-9 place-items-center border-2 border-line bg-surface disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="tabular">
            Page {current + 1} of {pages}
          </span>
          <button
            type="button"
            onClick={() => setPage(current + 1)}
            disabled={current >= pages - 1}
            className="grid size-9 place-items-center border-2 border-line bg-surface disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </nav>
    </div>
  );
}
