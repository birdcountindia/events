import type { EventResults, SpeciesSummary } from '@/api/types';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { SpeciesTile } from '@/components/species/SpeciesTile';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { tileCredits } from '@/content/speciesPhotos';
import { NotableSpeciesList } from '@/components/report/NotableSpeciesList';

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
    key: 'frequency',
    header: 'Reporting frequency',
    value: (s) => s.frequency ?? null,
    align: 'right',
    render: (s) =>
      s.frequency == null ? (
        <span className="text-muted">Not available</span>
      ) : (
        `${s.frequency.toLocaleString('en-IN')}%`
      ),
  },
];

/**
 * Species highlights: top five tiles, the full list with reporting frequency
 * (% of checklists, from the outputs' species list), flagged species, and the
 * most common species per region.
 */
export function SpeciesResults({ results }: { results: EventResults }) {
  const ranked = results.topSpecies.map((s, i) => ({ ...s, rank: i + 1 }));
  return (
    <div className="space-y-8">
      <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {ranked.slice(0, 5).map((sp) => (
          <li key={sp.code}>
            <SpeciesTile species={sp} />
          </li>
        ))}
      </ol>
      <PhotoRights credits={tileCredits(ranked.slice(0, 5))} className="-mt-5" />
      <DataTable
        rows={ranked}
        columns={COLUMNS}
        rowKey={(s) => s.code}
        caption="Species reported, by share of checklists"
        searchLabel="Search species"
        initialSort={{ key: 'frequency', dir: 'desc' }}
      />
      <NotableSpeciesList species={results.notableSpecies} />
      {results.speciesByRegion && results.speciesByRegion.length > 0 && (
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
