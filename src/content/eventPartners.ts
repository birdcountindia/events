import type { BCIEvent, Partner } from '@/api/types';

/**
 * Partners and collaborators of each count, from the supplied information
 * sheet, with the logos in public/images/Partners and Collaborators logos/logos/
 * (used as supplied; the folder name has spaces, so paths are URL-encoded).
 *
 * Like the banners (eventBanners.ts), partners belong to an event *series* and
 * are matched on the event's `seriesId`. Each organisation is listed once in
 * ORGANISATIONS, so a partner of several counts has one name and one logo
 * everywhere. An organisation with no confirmed logo file has `logo: null`
 * and is shown by name only.
 *
 * Checked against the files:
 *   - BS.png reads "Birdwatchers' Society" (the sheet's code is BWS).
 *   - BCI.png is the round version of the Bird Count India logo, matching the
 *     other round logos (the folder also has a wide wordmark, the bird mark on
 *     its own as birdcountindia.png and unnamed.jpg).
 *   - FES.png reads "Foundation for Ecological Security"; the sheet writes
 *     "Society" for GBBC and "Security" for Hareli, so the logo's wording is used.
 *   - KRBC.png is the Karnataka Rajyotsava Bird Count's own logo, not the logo
 *     of either listed organisation, so neither gets it.
 *   - "ebird in(1).png" (Powered by eBird India) isn't on the sheet: not used.
 */
const DIR = `/images/${encodeURIComponent('Partners and Collaborators logos')}/logos`;
const logo = (file: string) => `${DIR}/${encodeURIComponent(file)}`;

export const ORGANISATIONS = {
  bci: { name: 'Bird Count India', logo: logo('BCI.png') },
  fes: { name: 'Foundation for Ecological Security', logo: logo('FES.png') },
  wwf: { name: 'WWF', logo: logo('WWF.png') },
  kbm: { name: 'Kerala Bird Monitoring', logo: logo('KBM.png') },
  rspn: { name: 'Royal Society for Protection of Nature', logo: logo('RSFPON.png') },
  bcn: { name: 'Bird Conservation Nepal', logo: logo('BCN.png') },
  ewn: { name: 'Eco Warriors Nagaland', logo: logo('EWN.png') },
  fabmith: {
    name: 'Forest and Biodiversity Management in the Himalayas',
    logo: logo('FABMITH.png'),
  },
  'nagaland-defcc': {
    name: 'Department of Environment, Forests and Climate Change, Government of Nagaland',
    logo: null,
  },
  nfmp: { name: 'Nagaland Forest Management Project', logo: null },
  abmn: { name: 'Assam Bird Monitoring Network', logo: logo('ABMN.png') },
  tbn: { name: 'Tamil Birders Network', logo: logo('TBN.png') },
  bws: { name: 'Birdwatchers’ Society', logo: logo('BS.png') },
  tbbw: { name: 'The Bhubaneswar Bird Walks', logo: logo('TBBW.png') },
  nzp: { name: 'Nandankanan Zoological Park', logo: logo('NZP.png') },
  mm: { name: 'Mad Martins', logo: logo('MM.png') },
  tt: { name: 'Titli Trust', logo: logo('TT.png') },
  dnw: { name: 'Doon Nature Walks', logo: logo('DNW.png') },
  bawoc: { name: 'Birds & Wildlife of Chhattisgarh', logo: logo('BAWOC.png') },
  yuvan: { name: 'Yuvan', logo: null },
  'chhattisgarh-ws': { name: 'Chhattisgarh Wildlife Society', logo: null },
  'chhattisgarh-fd': { name: 'Forest Department of Chhattisgarh', logo: null },
  'karnataka-fd': { name: 'Karnataka Forest Department', logo: null },
  kbmn: { name: 'Karnataka Bird Monitoring Network', logo: null },
} satisfies Record<string, { name: string; logo: string | null }>;

type OrgId = keyof typeof ORGANISATIONS;

/** seriesId → its partners, in the sheet's order. */
export const SERIES_PARTNERS: Record<string, OrgId[]> = {
  gbbc: ['fes', 'wwf', 'bci'],
  'onam-bird-count': ['kbm', 'wwf'],
  'wild-bird-day': ['bci'],
  'endemic-bird-day': ['bci'],
  'himalayan-bird-count': ['rspn', 'bcn', 'bci'],
  'tokhu-emong-bird-count': ['ewn', 'fabmith', 'nagaland-defcc', 'nfmp'],
  // Bihu (Assam): the festival page and both of its counts.
  'bihu-bird-count': ['abmn'],
  'bohag-bihu-bird-count': ['abmn'],
  'magh-bihu-bird-count': ['abmn'],
  'pongal-bird-count': ['tbn'],
  'poila-baishakh-bird-count': ['bws'],
  'rajo-bird-count': ['tbbw', 'nzp', 'mm'],
  'uttarakhand-bird-count': ['tt', 'dnw'],
  'hareli-bird-count': ['bawoc', 'fes', 'yuvan', 'chhattisgarh-ws', 'chhattisgarh-fd', 'wwf'],
  // No event on the dashboard yet (no outputs); its partners still count on About.
  'karnataka-rajyotsava-bird-count': ['karnataka-fd', 'kbmn'],
};

const toPartner = (id: OrgId): Partner => ({ id, ...ORGANISATIONS[id] });

/**
 * The event's partners: those in its own data when it lists any (e.g. from the
 * backend later), otherwise its series' partners from the sheet.
 */
export function eventPartners(event: Pick<BCIEvent, 'seriesId' | 'partners'>): Partner[] {
  if (event.partners.length > 0) return event.partners;
  return (SERIES_PARTNERS[event.seriesId] ?? []).map(toPartner);
}

/**
 * Every partner of every count, each once: first in the order the sheet lists
 * the counts, then any listed only in event data.
 */
export function allPartners(events: Pick<BCIEvent, 'seriesId' | 'partners'>[] = []): Partner[] {
  const seen = new Map<string, Partner>();
  for (const ids of Object.values(SERIES_PARTNERS))
    for (const id of ids) if (!seen.has(id)) seen.set(id, toPartner(id));
  for (const e of events) for (const p of e.partners) if (!seen.has(p.id)) seen.set(p.id, p);
  return [...seen.values()];
}
