import type { BCIEvent } from '@/api/types';

/**
 * Event banners (public/images/event_banners/drive-Banners/). Each count has a
 * large and a small version, named <CODE>_L.png (900×600, 3:2) and
 * <CODE>_S.png (400×300, 4:3), as supplied.
 *
 * Banners belong to an event *series*, so they are matched on the event's
 * existing `seriesId` (set per output folder in scripts/bci-data/catalog.mjs).
 * The place comes from the event's own data (its state or national scope),
 * not from this table. Every banner below was checked against the event it
 * names: the banner's own wording, and the state and dates in the outputs.
 *
 * To add a banner: put <CODE>_L.png and <CODE>_S.png in the folder and add a
 * line here with the event's seriesId.
 */
export const BANNER_DIR = 'images/event_banners/drive-Banners';

export type BannerSize = 'L' | 'S';

/** Pixel size and Tailwind aspect class of each variant. */
export const BANNER_SIZES = {
  L: { width: 900, height: 600, aspect: 'aspect-[3/2]' },
  S: { width: 400, height: 300, aspect: 'aspect-[4/3]' },
} as const;

interface BannerEntry {
  /** File code: <code>_L.png / <code>_S.png. */
  code: string;
  /** The count as the banner names it (for alt text). */
  title: string;
}

/** seriesId → banner. */
export const EVENT_BANNERS: Record<string, BannerEntry> = {
  gbbc: { code: 'GBBC', title: 'Great Backyard Bird Count' },
  'campus-bird-count': { code: 'CBC', title: 'Campus Bird Count' },
  'endemic-bird-day': { code: 'EBD', title: 'Endemic Bird Day' },
  'wild-bird-day': { code: 'WBD', title: 'Wild Bird Day' },
  'himalayan-bird-count': { code: 'HBC', title: 'Himalayan Bird Count' },
  'onam-bird-count': { code: 'OBC', title: 'Onam Bird Count' }, // Kerala
  'pongal-bird-count': { code: 'PBC', title: 'Pongal Bird Count' }, // Tamil Nadu
  'rajo-bird-count': { code: 'RBC', title: 'Rajo Bird Count' }, // Odisha
  'hareli-bird-count': { code: 'HaBC', title: 'Hareli Bird Festival' }, // Chhattisgarh
  'poila-baishakh-bird-count': { code: 'PBBC', title: 'Poila Baisakh Bird Count' }, // West Bengal
  'uttarakhand-bird-count': { code: 'UBC', title: 'Uttarakhand Bird Count' },
  'tokhu-emong-bird-count': { code: 'TEBC', title: 'Tokhü Emong Bird Count' }, // Nagaland
  // Bihu (Assam): the festival page and both of its counts share one banner.
  'bihu-bird-count': { code: 'BBC', title: 'Bihu Bird Count' },
  'bohag-bihu-bird-count': { code: 'BBC', title: 'Bihu Bird Count' },
  'magh-bihu-bird-count': { code: 'BBC', title: 'Bihu Bird Count' },
};

/**
 * Banners in the folder with no event on the dashboard yet. KRBC (Karnataka
 * Rajyotsava Bird Count) has no outputs; add its seriesId above once it does.
 */
export const UNUSED_BANNERS = ['KRBC'] as const;

/** The event's code (GBBC, OBC, HaBC…), from its series; null if it has none. */
export const eventCode = (event: Pick<BCIEvent, 'seriesId'>): string | null =>
  EVENT_BANNERS[event.seriesId]?.code ?? null;

export interface EventBanner {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Tailwind aspect class matching the image, so nothing is cropped. */
  aspect: string;
}

/**
 * The banner for an event in the given size, or null when its series has
 * none (the caller then shows its usual photo or illustrated placeholder).
 */
export function eventBanner(
  event: Pick<BCIEvent, 'seriesId' | 'name'>,
  size: BannerSize,
): EventBanner | null {
  const entry = EVENT_BANNERS[event.seriesId];
  if (!entry) return null;
  const { width, height, aspect } = BANNER_SIZES[size];
  return {
    src: `${import.meta.env.BASE_URL}${BANNER_DIR}/${entry.code}_${size}.png`,
    alt: `${entry.title} banner`,
    width,
    height,
    aspect,
  };
}
