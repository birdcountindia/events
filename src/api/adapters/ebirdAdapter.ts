/**
 * eBird API 2.0 source — STUB.
 *
 * ⚠️ This must run in the backend/serverless layer, not in the browser. The
 * eBird API key (`X-eBirdApiToken` header) is a secret and must never be in a
 * VITE_* variable or anywhere in the frontend bundle. The frontend reads eBird
 * figures through the BCI backend (see docs/BACKEND_CONTRACT.md).
 *
 * The mapping functions below are pure and safe to share between backend and
 * tests; they show how eBird payloads become domain types.
 *
 * Useful endpoints (https://documenter.getpostman.com/view/664302/S1ENwy59):
 *   GET /v2/product/stats/{regionCode}/{y}/{m}/{d}  → daily totals (checklists, contributors, species)
 *   GET /v2/product/spplist/{regionCode}            → species codes recorded in a region
 *   GET /v2/ref/taxonomy/ebird?species=…&fmt=json   → common / scientific names
 *   GET /v2/ref/hotspot/{regionCode}?fmt=json       → hotspots
 * Region codes: "IN", "IN-KL", "IN-KL-TV", "NP", "BT".
 */
import type { SpeciesSummary, StatItem } from '../types';
import { toStat } from '../normalize';

/** Shape of /v2/product/stats/{region}/{y}/{m}/{d}. */
export interface EbirdDailyStats {
  numChecklists: number;
  numContributors: number;
  numSpecies: number;
}

export interface EbirdTaxon {
  speciesCode: string;
  comName: string;
  sciName: string;
}

/**
 * Sums daily stats over an event's dates. Contributors and species can't be
 * summed across days (people and species repeat), so the backend should use
 * the max per day as a lower bound or, better, the EPE-computed unique count.
 */
export function mapEbirdStats(days: EbirdDailyStats[], asOf: string): StatItem[] {
  const checklists = days.reduce((acc, d) => acc + d.numChecklists, 0);
  const contributors = days.length ? Math.max(...days.map((d) => d.numContributors)) : null;
  const species = days.length ? Math.max(...days.map((d) => d.numSpecies)) : null;
  return [
    toStat('checklists', 'Checklists', checklists, { source: 'ebird', asOf }),
    toStat('eBirders', 'eBirders', contributors, { source: 'ebird', asOf }),
    toStat('species', 'Species', species, { source: 'ebird', asOf }),
  ];
}

export function mapEbirdTaxon(taxon: EbirdTaxon, checklists: number | null = null): SpeciesSummary {
  return {
    code: taxon.speciesCode,
    commonName: taxon.comName,
    scientificName: taxon.sciName,
    checklists,
  };
}

// TODO(backend): implement fetchEventStats(regionCode, startDate, endDate) in the
// serverless layer with caching (eBird asks clients to keep request rates low).
