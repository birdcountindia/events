import { useSearchParams } from 'react-router-dom';
import type { Campus, EventResults, RegionStat } from '@/api/types';
import { stateName } from '@/api/reference/states';
import { formatNumber } from '@/lib/format';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Select } from '@/components/ui/Select';

const pendingCell = (v: number | null) =>
  v === null ? <span className="text-muted">Pending</span> : formatNumber(v);

const CAMPUS_COLUMNS: Column<Campus>[] = [
  { key: 'name', header: 'Campus', value: (c) => c.name, rowHeader: true },
  { key: 'state', header: 'State', value: (c) => stateName(c.stateCode) },
  {
    key: 'species',
    header: 'Species',
    value: (c) => c.species,
    align: 'right',
    render: (c) => pendingCell(c.species),
  },
  {
    key: 'ebirders',
    header: 'eBirders',
    value: (c) => c.eBirders,
    align: 'right',
    render: (c) => pendingCell(c.eBirders),
  },
  {
    key: 'common',
    header: 'Most common species',
    value: (c) => c.mostCommonSpecies,
    render: (c) => c.mostCommonSpecies ?? <span className="text-muted">Not reported</span>,
  },
];

const REGION_COLUMNS: Column<RegionStat>[] = [
  { key: 'name', header: 'Region', value: (r) => r.name, rowHeader: true },
  {
    key: 'checklists',
    header: 'Checklists',
    value: (r) => r.checklists,
    align: 'right',
    render: (r) => formatNumber(r.checklists, '–'),
  },
  {
    key: 'species',
    header: 'Species',
    value: (r) => r.species,
    align: 'right',
    render: (r) => formatNumber(r.species, '–'),
  },
  {
    key: 'ebirders',
    header: 'eBirders',
    value: (r) => r.eBirders,
    align: 'right',
    render: (r) => formatNumber(r.eBirders, '–'),
  },
];

/** Campus table (Campus Bird Count) or regional table for every other event. */
export function ResultsDataTable({ results }: { results: EventResults }) {
  const [params, setParams] = useSearchParams();

  if (results.campuses.length > 0) {
    const states = [...new Set(results.campuses.map((c) => c.stateCode))].sort((a, b) =>
      stateName(a).localeCompare(stateName(b)),
    );
    const requested = params.get('state');
    const stateFilter = requested && states.includes(requested) ? requested : 'all';
    const rows =
      stateFilter === 'all'
        ? results.campuses
        : results.campuses.filter((c) => c.stateCode === stateFilter);
    return (
      <DataTable
        // Re-mount on filter change so pagination resets.
        key={stateFilter}
        rows={rows}
        columns={CAMPUS_COLUMNS}
        rowKey={(c) => c.id}
        caption="Participating campuses"
        searchLabel="Search campuses"
        initialSort={{ key: 'species', dir: 'desc' }}
        toolbar={
          <Select
            label="State"
            className="w-52"
            value={stateFilter}
            options={[
              { value: 'all', label: 'All states' },
              ...states.map((s) => ({ value: s, label: stateName(s) })),
            ]}
            onChange={(v) => {
              const next = new URLSearchParams(params);
              if (v === 'all') next.delete('state');
              else next.set('state', v);
              setParams(next, { replace: true, preventScrollReset: true });
            }}
          />
        }
      />
    );
  }

  return (
    <DataTable
      rows={results.regions}
      columns={REGION_COLUMNS}
      rowKey={(r) => r.id}
      caption={`Figures by ${results.regionLevel}`}
      searchLabel={`Search ${results.regionLevel === 'country' ? 'countries' : results.regionLevel === 'state' ? 'states' : 'districts'}`}
      initialSort={{ key: 'checklists', dir: 'desc' }}
    />
  );
}
