/**
 * Links to eBird, State of India's Birds (SoIB) and Birds of the World (BoW).
 * All of them are keyed by eBird codes taken from the data (species codes from
 * the eBird taxonomy, region codes as written in the eBird records), never
 * guessed from names.
 */
import type { SpeciesSummary } from '@/api/types';

export interface ExternalLink {
  label: string;
  href: string;
}

/** eBird species page (photos, sounds, range map), optionally for one region. */
export const ebirdSpeciesUrl = (code: string, region?: string) =>
  `https://ebird.org/species/${encodeURIComponent(code)}${region ? `/${encodeURIComponent(region)}` : ''}`;

/** eBird region page (recent checklists, top hotspots, species list). */
export const ebirdRegionUrl = (region: string) =>
  `https://ebird.org/region/${encodeURIComponent(region)}`;

/** SoIB species factsheet (only species assessed in SoIB have one). */
export const soibSpeciesUrl = (code: string) =>
  `https://stateofindiasbirds.in/species/${encodeURIComponent(code)}/`;

/** Birds of the World species account. */
export const bowSpeciesUrl = (code: string) =>
  `https://birdsoftheworld.org/bow/species/${encodeURIComponent(code)}/cur/introduction`;

/** "Submit a checklist" on eBird. */
export const EBIRD_SUBMIT_URL = 'https://ebird.org/submit';
/** eBird India portal. */
export const EBIRD_INDIA_URL = 'https://ebird.org/india/home';

/**
 * The species' fact page: its SoIB factsheet when SoIB assessed it (has a
 * priority status), otherwise its Birds of the World account.
 */
export function speciesFactLink(species: SpeciesSummary): ExternalLink | null {
  if (!species.ebirdCode) return null;
  return species.status?.soib
    ? { label: 'SoIB factsheet', href: soibSpeciesUrl(species.ebirdCode) }
    : { label: 'Birds of the World', href: bowSpeciesUrl(species.ebirdCode) };
}

/** Fact page plus the eBird species page (India view). */
export function speciesLinks(species: SpeciesSummary): ExternalLink[] {
  if (!species.ebirdCode) return [];
  return [
    speciesFactLink(species)!,
    { label: 'eBird', href: ebirdSpeciesUrl(species.ebirdCode, 'IN') },
  ];
}
