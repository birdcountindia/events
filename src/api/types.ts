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

export type DataSourceId = 'epe' | 'ebird' | 'sheets' | 'mock';

export type StatKey =
  | 'eBirders'
  | 'checklists'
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
  date: ISODate;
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

export interface SpeciesSummary {
  code: string; // eBird species code
  commonName: string;
  scientificName: string;
  /** Number of checklists reporting the species (frequency), if known. */
  checklists: number | null;
  /** % of checklists reporting it. */
  frequency?: number | null;
  image?: ImageRef;
  /** Conservation and distribution status, when known. */
  status?: SpeciesStatus;
  /** Slugs of events where the species was recorded. */
  eventSlugs?: string[];
}

/** IUCN Red List categories relevant to Indian birds, most threatened first. */
export type IucnCategory = 'CR' | 'EN' | 'VU' | 'NT' | 'LC';
/** State of India's Birds (SoIB) conservation priority. */
export type SoibPriority = 'High' | 'Moderate' | 'Low';
export type Endemism = 'india' | 'subcontinent' | null;
export type MigratoryStatus =
  'Resident' | 'Winter visitor' | 'Local migrant' | 'Altitudinal migrant';

export interface SpeciesStatus {
  iucn: IucnCategory;
  soib: SoibPriority;
  /** Endemic to India, to the Indian subcontinent, or not endemic. */
  endemic: Endemism;
  migratory: MigratoryStatus;
}

export interface YearPoint {
  year: number;
  eBirders: number | null;
  checklists: number | null;
  species: number | null;
  districts?: number | null;
  personHours?: number | null;
}

export interface Campus {
  id: string;
  name: string;
  city?: string;
  stateCode: string;
  species: number | null;
  eBirders: number | null;
  mostCommonSpecies: string | null;
}

/** State, UT, district or country with its participation numbers. */
export interface RegionStat {
  id: string; // ISO-like code: "IN-MH", "KL-TVM", "BT"
  name: string;
  checklists: number | null;
  species: number | null;
  eBirders: number | null;
  districtsCovered?: number | null;
  campuses?: string[]; // campus ids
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
  };
  image: ImageRef;
  partners: Partner[];
  parentSlug?: string;
  subEvents?: SubEventRef[];
  website?: string;
  lastUpdated?: ISOTimestamp;
  /** Event featured as the mockup's "Same birds. New stories." style highlight. */
  featured?: boolean;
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
}

export interface HomeSummary {
  participationByYear: { year: number; eBirders: number }[];
  topSpecies: SpeciesSummary[];
  asOf: ISOTimestamp;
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
