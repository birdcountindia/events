import type { Campus, EventResults, RegionStat } from '@/api/types';
import { formatNumber } from '@/lib/format';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { ebirdRegionUrl } from '@/lib/externalLinks';

/** Missing from the outputs (not zero). */
const missingCell = (v: number | null | undefined) =>
  v == null ? <span className="text-muted">Not available</span> : formatNumber(v);

const CAMPUS_COLUMNS: Column<Campus>[] = [
  { key: 'name', header: 'Campus', value: (c) => c.name, rowHeader: true },
  {
    key: 'checklists',
    header: 'Checklists',
    value: (c) => c.checklists ?? null,
    align: 'right',
    render: (c) => missingCell(c.checklists),
  },
  {
    key: 'species',
    header: 'Species',
    value: (c) => c.species,
    align: 'right',
    render: (c) => missingCell(c.species),
  },
  {
    key: 'ebirders',
    header: 'eBirders',
    value: (c) => c.eBirders,
    align: 'right',
    render: (c) => missingCell(c.eBirders),
  },
  {
    key: 'common',
    hideOnMobile: true,
    header: 'Most common species',
    value: (c) => c.mostCommonSpecies,
    render: (c) => c.mostCommonSpecies ?? <span className="text-muted">Not available</span>,
  },
];

const REGION_COLUMNS: Column<RegionStat>[] = [
  { key: 'name', header: 'Region', value: (r) => r.name, rowHeader: true },
  {
    key: 'checklists',
    header: 'Checklists',
    value: (r) => r.checklists,
    align: 'right',
    render: (r) => missingCell(r.checklists),
  },
  {
    key: 'species',
    header: 'Species',
    value: (r) => r.species,
    align: 'right',
    render: (r) => missingCell(r.species),
  },
  {
    key: 'ebirders',
    header: 'eBirders',
    value: (r) => r.eBirders,
    align: 'right',
    render: (r) => missingCell(r.eBirders),
  },
  {
    key: 'ebird',
    hideOnMobile: true,
    header: 'eBird',
    value: () => null,
    sortable: false,
    render: (r) =>
      r.ebirdRegion ? (
        <ExternalLink href={ebirdRegionUrl(r.ebirdRegion)} className="text-xs">
          View
        </ExternalLink>
      ) : null,
  },
];

/** Campus table (Campus Bird Count) or regional table for every other event. */
export function ResultsDataTable({ results }: { results: EventResults }) {
  if (results.campuses.length > 0) {
    return (
      <DataTable
        rows={results.campuses}
        columns={CAMPUS_COLUMNS}
        rowKey={(c) => c.id}
        caption="Participating campuses"
        searchLabel="Search campuses"
        initialSort={{ key: 'species', dir: 'desc' }}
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
