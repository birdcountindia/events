import type { BCIEvent } from '@/api/types';
import { eventCode } from './eventBanners';

/**
 * Partner and collaborator logos for each count: the single, static source
 * for both the event pages and About BCI. Logos only; names are kept for alt
 * text, never shown.
 *
 * The two tables below are plain data (logo code → file, event code → logo
 * codes), so a loader (e.g. from a spreadsheet) can later supply the same
 * shapes without any change to the components.
 *
 * Files: public/images/Partners and Collaborators logos/logos/, used as
 * supplied (the folder name has spaces, so paths are URL-encoded). Checked:
 *   - BWS → BS.png, which reads "Birdwatchers' Society".
 *   - BCI → BCI.png, the round Bird Count India logo that matches the other
 *     round logos (not the wide wordmark, nor the bird-only marks
 *     birdcountindia.png and unnamed.jpg).
 *   - KRBC → KRBC.png, the Karnataka Rajyotsava Bird Count's own logo, as the
 *     sheet maps it.
 *   - "ebird in(1).png" isn't on the sheet: not used.
 * Collaborators the sheet marks in red (TEBC: the Nagaland environment
 * department and forest management project; HaBC: the Chhattisgarh forest
 * department and WWF) are left out entirely, as are partners without a logo.
 */
const DIR = `/images/${encodeURIComponent('Partners and Collaborators logos')}/logos`;

export interface PartnerLogoEntry {
  /** Logo code from the sheet, e.g. "FES". */
  code: string;
  /** The organisation, for alt text only. */
  name: string;
  /** URL of the local logo file. */
  src: string;
}

/** Logo code → the organisation and its file. */
export const PARTNER_LOGOS: Record<string, { name: string; file: string }> = {
  FES: { name: 'Foundation for Ecological Security', file: 'FES.png' },
  WWF: { name: 'WWF', file: 'WWF.png' },
  BCI: { name: 'Bird Count India', file: 'BCI.png' },
  KBM: { name: 'Kerala Bird Monitoring', file: 'KBM.png' },
  RSFPON: { name: 'Royal Society for Protection of Nature', file: 'RSFPON.png' },
  BCN: { name: 'Bird Conservation Nepal', file: 'BCN.png' },
  EWN: { name: 'Eco Warriors Nagaland', file: 'EWN.png' },
  FABMITH: { name: 'Forest and Biodiversity Management in the Himalayas', file: 'FABMITH.png' },
  ABMN: { name: 'Assam Bird Monitoring Network', file: 'ABMN.png' },
  TBN: { name: 'Tamil Birders Network', file: 'TBN.png' },
  BWS: { name: 'Birdwatchers’ Society', file: 'BS.png' },
  TBBW: { name: 'The Bhubaneswar Bird Walks', file: 'TBBW.png' },
  NZP: { name: 'Nandankanan Zoological Park', file: 'NZP.png' },
  MM: { name: 'Mad Martins', file: 'MM.png' },
  TT: { name: 'Titli Trust', file: 'TT.png' },
  DNW: { name: 'Doon Nature Walks', file: 'DNW.png' },
  BAWOC: { name: 'Birds & Wildlife of Chhattisgarh', file: 'BAWOC.png' },
  KRBC: { name: 'Karnataka Rajyotsava Bird Count', file: 'KRBC.png' },
};

/** Event code → its logo codes, in the sheet's order. */
export const EVENT_PARTNER_LOGOS: Record<string, string[]> = {
  GBBC: ['FES', 'WWF', 'BCI'],
  OBC: ['KBM'],
  WBD: ['BCI'],
  EBD: ['BCI'],
  HBC: ['RSFPON', 'BCN', 'BCI'],
  TEBC: ['EWN', 'FABMITH'],
  BBC: ['ABMN'],
  PBC: ['TBN'],
  PBBC: ['BWS'],
  RBC: ['TBBW', 'NZP', 'MM'],
  UBC: ['TT', 'DNW'],
  HaBC: ['BAWOC', 'FES'],
  KRBC: ['KRBC'],
};

/** A logo code's entry, or null when the code has no confirmed file. */
function logoEntry(code: string): PartnerLogoEntry | null {
  const logo = PARTNER_LOGOS[code];
  return logo ? { code, name: logo.name, src: `${DIR}/${encodeURIComponent(logo.file)}` } : null;
}

const entries = (codes: string[]) =>
  codes.map(logoEntry).filter((l): l is PartnerLogoEntry => l !== null);

/** The logos for an event code (none for a code not on the sheet). */
export const partnerLogosForCode = (code: string | null): PartnerLogoEntry[] =>
  code ? entries(EVENT_PARTNER_LOGOS[code] ?? []) : [];

/** The logos for an event, found through its event code. */
export const eventPartnerLogos = (event: Pick<BCIEvent, 'seriesId'>): PartnerLogoEntry[] =>
  partnerLogosForCode(eventCode(event));

/** Every logo across all the counts, each once, in the sheet's order. */
export const allPartnerLogos = (): PartnerLogoEntry[] =>
  entries([...new Set(Object.values(EVENT_PARTNER_LOGOS).flat())]);
