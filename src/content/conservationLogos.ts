/**
 * The supplied conservation logos (public/images/conservation-logos), keyed by
 * the exact values in the SoIB reference sheet. A value with no entry here
 * (e.g. IUCN "Not recognized", SoIB not assessed, or no classification at all)
 * gets no logo: the text says what is known instead.
 *
 * IUCN: the PNG set has the letters drawn in; the SVGs set them in the
 * FreeSans font, which most browsers don't have, so the PNGs are used where
 * there is one. DD/NE/EW/EX exist only as SVGs (no species in the data has
 * them today).
 *
 * Not used: unidentified/Asset 8wreathed.png and Asset 9wreathed.png (octagons
 * marked "II" and "I"). They may be CITES appendix or Wildlife Protection Act
 * schedule marks, but nothing says which, and the data has neither field.
 */

const DIR = '/images/conservation-logos';

export interface ConservationLogo {
  src: string;
  /** Short code shown on the logo, e.g. "VU" or "HIGH". */
  code: string;
  /** What the logo means in full, for alt text and tooltips. */
  label: string;
}

const iucn = (code: string, name: string, file: string): [string, ConservationLogo] => [
  name,
  { src: `${DIR}/iucn/${file}`, code, label: `IUCN Red List: ${name}` },
];

const IUCN_LOGOS = new Map<string, ConservationLogo>([
  iucn('CR', 'Critically Endangered', 'png/Critically%20Endangered.png'),
  iucn('EN', 'Endangered', 'png/Endangered.png'),
  iucn('VU', 'Vulnerable', 'png/Vulnerable.png'),
  iucn('NT', 'Near Threatened', 'png/Near%20Threatened.png'),
  iucn('LC', 'Least Concern', 'png/Least%20Concern.png'),
  iucn('DD', 'Data Deficient', 'svg/DD.svg'),
  iucn('NE', 'Not Evaluated', 'svg/NE.svg'),
  iucn('EW', 'Extinct in the Wild', 'svg/EW.svg'),
  iucn('EX', 'Extinct', 'svg/EX.svg'),
]);

const SOIB_LOGOS = new Map<string, ConservationLogo>(
  (['High', 'Moderate', 'Low'] as const).map((level) => [
    level,
    {
      src: `${DIR}/soib-priority/${level}.png`,
      code: level.toUpperCase(),
      label: `State of India’s Birds: ${level} priority`,
    },
  ]),
);

/** Logo for an IUCN category as the sheet writes it ("Vulnerable"), or null. */
export const iucnLogo = (category: string | null | undefined): ConservationLogo | null =>
  (category && IUCN_LOGOS.get(category)) || null;

/** Logo for a SoIB priority ("High" | "Moderate" | "Low"), or null. */
export const soibLogo = (priority: string | null | undefined): ConservationLogo | null =>
  (priority && SOIB_LOGOS.get(priority)) || null;
