import type { EventResults, SpeciesSummary } from '@/api/types';
import { formatNumber } from '@/lib/format';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { SpeciesTile } from '@/components/species/SpeciesTile';

const COLUMNS: Column<SpeciesSummary & { rank: number }>[] = [
  { key: 'rank', header: '#', value: (s) => s.rank, align: 'right' },
  {
    key: 'name',
    header: 'Species',
    // Includes the scientific name so either can be searched.
    value: (s) => `${s.commonName} ${s.scientificName}`,
    rowHeader: true,
    render: (s) => (
      <>
        {s.commonName}{' '}
        <span className="text-xs font-normal text-muted italic">{s.scientificName}</span>
      </>
    ),
  },
  {
    key: 'checklists',
    header: 'Checklists',
    value: (s) => s.checklists,
    align: 'right',
    render: (s) => formatNumber(s.checklists),
  },
  {
    key: 'frequency',
    header: 'Frequency',
    value: (s) => s.frequency ?? null,
    align: 'right',
    render: (s) => (s.frequency == null ? 'N/A' : `${s.frequency.toLocaleString('en-IN')}%`),
  },
];

/** Species highlights: top five tiles, a sortable list, and top species per region. */
export function SpeciesResults({ results }: { results: EventResults }) {
  const ranked = results.topSpecies.map((s, i) => ({ ...s, rank: i + 1 }));
  return (
    <div className="space-y-8">
      <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {ranked.slice(0, 5).map((sp) => (
          <li key={sp.code}>
            <SpeciesTile species={sp} rank={sp.rank} />
          </li>
        ))}
      </ol>
      <DataTable
        rows={ranked}
        columns={COLUMNS}
        rowKey={(s) => s.code}
        caption="Species reported, by number of checklists"
        searchLabel="Search species"
        initialSort={{ key: 'checklists', dir: 'desc' }}
      />
      {results.speciesByRegion && (
        <div>
          <h3 className="mb-3 font-display text-xl">Most common species by region</h3>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {results.speciesByRegion.map((r) => (
              <li key={r.region} className="border-2 border-hairline bg-surface p-4">
                <p className="mb-2 text-sm font-bold">{r.region}</p>
                <ol className="list-decimal space-y-0.5 pl-5 text-sm">
                  {r.species.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
