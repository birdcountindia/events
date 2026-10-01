import { useSearchParams } from 'react-router-dom';
import type { RegionStat } from '@/api/types';

/**
 * Selected region (state, district or country) kept in the URL (?region=IN-UK)
 * so a view can be shared. Defaults to the busiest region; an unknown ID in
 * the URL falls back gracefully and is reported via `unknownRequest`.
 */
export function useSelectedRegion(regions: RegionStat[]) {
  const [params, setParams] = useSearchParams();
  const requested = params.get('region');
  const fallback =
    [...regions].sort((a, b) => (b.checklists ?? 0) - (a.checklists ?? 0))[0]?.id ?? null;
  const known = requested ? regions.some((r) => r.id === requested) : false;
  const select = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('region', id);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  return {
    selectedId: known ? requested : fallback,
    unknownRequest: requested && !known ? requested : null,
    select,
  };
}
