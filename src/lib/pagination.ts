/** Page numbers to show (1-based), with 'gap' where a run of pages is skipped. */
export type PageItem = number | 'gap';

/**
 * Compact page list: first, last, and the pages around the current one.
 * pageItems(6, 28) → [1, 'gap', 5, 6, 7, 'gap', 28]
 */
export function pageItems(current: number, total: number, around = 1): PageItem[] {
  const pages = new Set([1, total]);
  for (let p = current - around; p <= current + around; p++) {
    if (p >= 1 && p <= total) pages.add(p);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const items: PageItem[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    // Fill a single missing page instead of showing a gap for it.
    if (prev !== undefined && p - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) items.push('gap');
    items.push(p);
  });
  return items;
}

/** Number of pages for `count` items, never less than 1. */
export const pageCount = (count: number, perPage: number) =>
  Math.max(1, Math.ceil(count / perPage));

/** A page number read from the URL, clamped to 1…total (bad values → 1). */
export function parsePage(value: string | null, total: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? Math.min(n, total) : 1;
}
