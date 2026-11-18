/**
 * Domain model shared by every data source. UI components consume only these
 * types (through hooks); each adapter maps its raw source shape into them.
 */

export type ISODate = string; // "YYYY-MM-DD"
export type ISOTimestamp = string; // "2026-05-05T10:30:00+05:30"

export type EventCategory = 'main' | 'regional' | 'partner';

/** Which detail-page template an event uses. */
export type LayoutType =
  'national-state-map' | 'multi-country' | 'state-district-map' | 'parent-with-subevents';

/**
 * How far along an event's reporting is. Independent of date status: a completed
 * event can still be "preliminary" for weeks.
 */
export type DataStage = 'none' | 'live' | 'preliminary' | 'final';

/** 'outputs': the R analysis pipeline's files under outputs/outputs (see scripts/bci-data). */
export type DataSourceId = 'outputs' | 'epe' | 'ebird' | 'sheets';

export type StatKey =
  | 'eBirders'
  | 'checklists'
  | 'uniqueChecklists'
  | 'completeChecklists'
  | 'mediaChecklists'
  | 'observations'
  | 'personHours'
  | 'species'
  | 'campuses'
  | 'districts'
  | 'hotspots'
  | 'locations'
  | 'countries'
  | 'states'
  | 'events';

/** One headline number. `value: null` means not available; `pending` means "coming soon". */
export interface StatItem {
  key: StatKey;
  label: string;
  value: number | null;
  pending?: boolean;
  source?: DataSourceId;
  asOf?: ISOTimestamp;
}

export type SilhouetteKind = 'perched' | 'kingfisher' | 'wader' | 'peacock' | 'crow' | 'flying';
export type ImageTone = 'forest' | 'sky' | 'mustard' | 'coral' | 'wetland' | 'dusk';

export interface ImageRef {
  /** Photo URL. Leave null to show the illustrated placeholder. */
  src: string | null;
  /** Larger version for close-up viewing (lightbox); `src` stays the thumbnail. */
  fullSrc?: string | null;
  alt: string;
  credit?: string;
  /** Art direction for the placeholder shown until a photo exists. */
  placeholder?: { silhouette?: SilhouetteKind; tone?: ImageTone };
}

export interface Partner {
  id: string;
  name: string;
  url?: string;
  logo?: string | null;
  role?: string;
}

export interface OrganizerNote {
  id: string;
  author: string; // role/organisation, never a private individual's contact
  role?: string;
  /** Left out when the source doesn't date the note. */
  date?: ISODate;
  title?: string;
  body: string;
}

export interface GalleryPhoto {
  id: string;
  speciesName: string;
  photographer: string;
  location?: string;
  rating?: number; // 0-5
  image: ImageRef;
}

/**
 * A photo an event's coordinators picked from the Macaulay Library
 * (results/<event>/photos.csv → npm run photos → public/data/event-photos.json).
 * Details come from the asset's Macaulay Library page; null = not stated there.
 */
export interface EventPhoto {
  /** "ML612488413" */
  id: string;
  assetId: number;
  /** As the coordinator named it in the CSV. */
  speciesName: string;
  scientificName: string | null;
  photographer: string | null;
  location: string | null;
  /** As written on the Macaulay Library, e.g. "20 Dec 2023". */
  date: string | null;
  /** Image shape, so the masonry grid can reserve space before it loads. */
  width: number | null;
  height: number | null;
  /** e.g. "CC BY-SA 4.0" when the photographer released it so; null = © photographer. */
  license: string | null;
  licenseUrl: string | null;
  /** A placeholder (sample = yes in the CSV), not picked by the coordinators. */
  sample?: boolean;
  /** The asset's page on the Macaulay Library. */
  sourceUrl: string;
  embedUrl: string;
  image: { src: string; fullSrc: string; alt: string };
}

export interface SpeciesSummary {
  code: string; // eBird species code
  commonName: string;
  scientificName: string;
  /** Number of checklists reporting the species (frequency), if known. */
  checklists: number | null;
  /** % of checklists reporting it. */
  frequency?: number | null;
  image?: ImageRef;
  /** eBird species code (e.g. "houspa"), used for eBird, SoIB and Birds of the World links. */
  ebirdCode?: string;
  /** Classification from the SoIB reference sheet; absent when the species isn't in it. */
  status?: SpeciesStatus;
  /** Slugs of events where the species was recorded. */
  eventSlugs?: string[];
}

/**
 * Species classification from the SoIB reference sheet
 * (reference-data/02_SoIB_2026_main_v0.xlsx, "India"). Values are copied
 * exactly; null means the sheet leaves it blank (e.g. SoIB not assessed).
 * A species with no `status` at all couldn't be matched to the sheet.
 */
export interface SpeciesStatus {
  /** SoIB 2023 Priority Status: "High" | "Moderate" | "Low", or null = not assessed. */
  soib: string | null;
  /** IUCN Category, e.g. "Least Concern", "Vulnerable", "Not recognized". */
  iucn: string | null;
  /** Endemicity region, e.g. "Western Ghats", or "Non-endemic". */
  endemicity: string | null;
  endemicToIndia: boolean;
  endemicToSubcontinent: boolean;
  endemicToHimalaya: boolean;
  /** Migratory Status within India, e.g. "Resident & Altitudinal Migrant". */
  migratory: string | null;
}

export interface YearPoint {
  year: number;
  eBirders: number | null;
  checklists: number | null;
  /** Unique checklists (group checklists counted once); national and Himalayan counts. */
  uniqueChecklists?: number | null;
  species: number | null;
  districts?: number | null;
  personHours?: number | null;
}

/**
 * Each species' reporting frequency (%) per year, from the analysis pipeline
 * (public/data/bci/species-trends/<slug>.json). `freq[i]` is for `years[i]`;
 * null where the species wasn't listed that year. Most frequent this year first.
 */
export interface SpeciesTrend {
  years: number[];
  species: { name: string; freq: (number | null)[] }[];
}

export interface Campus {
  id: string;
  name: string;
  city?: string;
  /** Unknown when the source doesn't say which state a campus is in. */
  stateCode?: string;
  species: number | null;
  eBirders: number | null;
  checklists?: number | null;
  mostCommonSpecies: string | null;
}

/** State, UT, district or country with its participation numbers. */
export interface RegionStat {
  id: string; // ISO-like code: "IN-MH", "IN-KL:thrissur", "BT"
  name: string;
  checklists: number | null;
  species: number | null;
  eBirders: number | null;
  districtsCovered?: number | null;
  /**
   * Places drawn separately on the map for a region without a shape of its
   * own, each with its own figures (e.g. "Daman and Diu" → Daman, Diu).
   * Map only: tables and rankings use the region's own row.
   */
  parts?: RegionStat[];
  campuses?: string[]; // campus ids
  /** eBird region code (e.g. "IN-KL", "IN-KL-TV", "NP"), for links to eBird. */
  ebirdRegion?: string;
  /** Code used by the data source when it differs from `id` (e.g. eBird "IN-KL-TV"). */
  code?: string;
  /** Countries: states/provinces with checklists, of those in the count area. */
  statesCovered?: number | null;
  statesTotal?: number | null;
}

/** One district's figures in a count (for rankings). */
export interface DistrictStat {
  name: string;
  state: string;
  country?: string;
  checklists: number | null;
  species: number | null;
  eBirders: number | null;
  ebirdRegion?: string;
}

/** One day of a multi-day count. */
export interface DayPoint {
  day: number;
  date: ISODate | null;
  eBirders: number | null;
  checklists: number | null;
  species: number | null;
}

/** A plot or map generated by the analysis pipeline. */
export interface OutputAsset {
  kind: 'plot' | 'map' | 'interactive-map';
  /** Which part of the page it belongs to. */
  section: 'trends' | 'where';
  title: string;
  src: string;
}

/** A published output file the visitor can download. */
export interface OutputFile {
  label: string;
  filename: string;
  format: string;
  bytes: number;
  href: string;
}

/** Summary figures for one of BCI's broad regions (e.g. "Himalaya", "Western Region"). */
export interface BroadRegionStat {
  name: string;
  eBirders: number | null;
  checklists: number | null;
  species: number | null;
}

export interface NotableSpecies {
  name: string;
  soib: string;
  endemicToIndia?: boolean;
}

export interface SubEventRef {
  slug: string;
  name: string;
  month: string;
}

export interface BCIEvent {
  id: string;
  slug: string;
  seriesId: string;
  name: string;
  shortName?: string;
  year: number;
  category: EventCategory;
  layoutType: LayoutType;
  /** e.g. "Universities · Colleges · Institutions" */
  audience: string;
  tagline: string;
  description: string;
  startDate: ISODate;
  endDate: ISODate;
  dataStage: DataStage;
  /** Headline stats, in display order. The set differs per event. */
  stats: StatItem[];
  scope: {
    level: 'national' | 'multi-country' | 'state';
    /** For state-level events, the state code (e.g. "IN-KL"). */
    stateCode?: string;
    countries?: string[];
    /** State name as written in the outputs (state-level counts). */
    stateName?: string;
    /** eBird region covering the count (e.g. "IN", "IN-KL"). */
    ebirdRegion?: string;
  };
  image: ImageRef;
  partners: Partner[];
  parentSlug?: string;
  subEvents?: SubEventRef[];
  website?: string;
  lastUpdated?: ISOTimestamp;
  /** Event featured as the mockup's "Same birds. New stories." style highlight. */
  featured?: boolean;
  /** False when there is no results record (e.g. a festival page whose counts report separately). */
  hasResults?: boolean;
  /** The display name was inferred, not stated in the outputs; confirm before publishing. */
  nameNeedsVerification?: boolean;
}

/** Rich results for one event (shown on the event detail and results pages). */
export interface EventResults {
  slug: string;
  dataStage: DataStage;
  asOf: ISOTimestamp | null;
  source: DataSourceId;
  kpis: StatItem[];
  /** Same metrics for the previous edition, for year-on-year comparison. */
  previousYear: YearPoint | null;
  history: YearPoint[];
  regions: RegionStat[];
  regionLevel: 'state' | 'district' | 'country';
  campuses: Campus[];
  topSpecies: SpeciesSummary[];
  speciesByRegion?: { region: string; species: string[] }[];
  notes: OrganizerNote[];
  gallery: GalleryPhoto[];
  /** Short line, e.g. "Figures may be revised when final results are published." */
  caveat?: string;
  /** Every district in the count area, for rankings; absent when the outputs have none. */
  districts?: DistrictStat[];
  /** Day-by-day figures; empty when the outputs have none. */
  daily: DayPoint[];
  broadRegions?: BroadRegionStat[];
  /** Species the outputs flag (SoIB priority, endemism). */
  notableSpecies: NotableSpecies[];
  /** Plots and maps generated by the pipeline. */
  assets: OutputAsset[];
  /** True when species-trends/<slug>.json exists (the pipeline's year-by-year analysis). */
  hasSpeciesTrend?: boolean;
  /** Published output files for this edition. */
  downloads: OutputFile[];
}

export interface HomeSummary {
  participationByYear: { year: number; eBirders: number }[];
  /** The count whose history `participationByYear` shows. */
  participationSource?: { slug: string; name: string };
  topSpecies: SpeciesSummary[];
  /** The edition `topSpecies` comes from. */
  topSpeciesSource?: { slug: string; name: string };
  asOf: ISOTimestamp | null;
}

export interface SearchResult {
  kind: 'event' | 'species' | 'location';
  id: string;
  label: string;
  sublabel?: string;
  to: string;
}

export interface EventFilters {
  query?: string;
  category?: EventCategory | 'all';
  month?: number | 'all'; // 0-11
  status?: 'all' | 'ongoing' | 'upcoming' | 'past';
}
