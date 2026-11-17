import type { EventResults } from '@/api/types';
import { SpeciesTile } from '@/components/species/SpeciesTile';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { tileCredits } from '@/content/speciesPhotos';
import { NotableSpeciesList } from '@/components/report/NotableSpeciesList';

/**
 * Species highlights: the five most reported species as photo tiles, flagged
 * species, and the most common species per region. (The full species list
 * with reporting frequencies is on the Species page, choosing this event, and
 * in the downloads.)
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
