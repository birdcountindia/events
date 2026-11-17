import { CONTRIBUTORS, FILES, FULL_DIR, THUMB_DIR } from 'virtual:species-photos';
import type { SpeciesSummary } from '@/api/types';
import type { ContributorRecord } from './contributorSheet';

/**
 * Local species photo library. Each file is named after the species' common
 * name ("Yellow-bellied Fairy-Fantail.jpg") and exists twice: a 480x320
 * thumbnail for grids and a 960x640 version for close-up viewing. Photographer
 * credits come from public/data/image-contributors.xlsx. The file list and the
 * credits are read from disk at build time (see build/speciesPhotosPlugin.ts).
 */
export interface SpeciesPhoto {
  /** Species common name, taken from the filename. */
  name: string;
  /** From the contributor sheet; empty when unknown. */
  scientificName: string;
  /** 480x320 image for thumbnails. */
  thumb: string;
  /** 960x640 image, loaded only when the photo is opened. */
  full: string;
  /** Photographer from the contributor sheet; undefined when there's no match. */
  contributor?: string;
}

/** Shown wherever a photo has no matching contributor record. */
export const CONTRIBUTOR_UNKNOWN = 'Contributor information unavailable.';

/** "Photo: Marco Valentini", or the fallback text. */
export const photoCredit = (contributor?: string | null) =>
  contributor ? `Photo: ${contributor}` : CONTRIBUTOR_UNKNOWN;

/** The species photos come from the Macaulay Library. */
export const PHOTO_SOURCE = 'Macaulay Library';

/** "Ramesh Desai / Macaulay Library", or just the source when the photographer is unknown. */
export const photoSourceLabel = (contributor?: string | null) =>
  contributor ? `${contributor} / ${PHOTO_SOURCE}` : PHOTO_SOURCE;

/** URL for a file in a public folder; spaces, apostrophes etc. are encoded. */
const urlFor = (dir: string, file: string) => `${dir}/${encodeURIComponent(file)}`;

const nameFromFile = (file: string) => file.replace(/\.[^.]+$/, '').trim();

/**
 * Match key for names: ignores case, accents, spacing and punctuation, and
 * treats "grey" and "gray" alike ("Indian Grey Hornbill" = "Indian Gray Hornbill").
 */
export const photoKey = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/grey/g, 'gray')
    .replace(/[^a-z0-9]/g, '');

export function speciesPhotosFrom(
  files: readonly string[],
  contributors: readonly ContributorRecord[] = [],
): Map<string, SpeciesPhoto> {
  const records = new Map(contributors.map((r) => [photoKey(r.commonName), r]));
  const map = new Map<string, SpeciesPhoto>();
  for (const file of files) {
    const name = nameFromFile(file);
    const key = photoKey(name);
    const record = records.get(key);
    map.set(key, {
      name,
      scientificName: record?.scientificName ?? '',
      thumb: urlFor(THUMB_DIR, file),
      full: urlFor(FULL_DIR, file),
      contributor: record?.contributor || undefined,
    });
  }
  return map;
}

export const SPECIES_PHOTOS = speciesPhotosFrom(FILES, CONTRIBUTORS);

const scientificIndex = (photos: Map<string, SpeciesPhoto>) => {
  const index = new Map<string, string>();
  for (const [key, photo] of photos) {
    if (photo.scientificName) index.set(photoKey(photo.scientificName), key);
  }
  return index;
};
const DEFAULT_SCIENTIFIC = scientificIndex(SPECIES_PHOTOS);

/** The library photo for a species: by scientific name first, then common name. */
export function photoForSpecies(
  species: Pick<SpeciesSummary, 'commonName' | 'scientificName'>,
  photos: Map<string, SpeciesPhoto> = SPECIES_PHOTOS,
): SpeciesPhoto | undefined {
  const index = photos === SPECIES_PHOTOS ? DEFAULT_SCIENTIFIC : scientificIndex(photos);
  const key =
    (species.scientificName && index.get(photoKey(species.scientificName))) ||
    photoKey(species.commonName);
  return photos.get(key);
}

/**
 * Attaches local photos (with their credit) to species, and adds the
 * photographed species that the data source doesn't list yet (no counts or
 * status). Species match by scientific name first, then by common name, so
 * spelling differences such as "Grey"/"Gray" don't create duplicates.
 */
export function withSpeciesPhotos(
  species: SpeciesSummary[],
  photos: Map<string, SpeciesPhoto> = SPECIES_PHOTOS,
): SpeciesSummary[] {
  const byScientific = scientificIndex(photos);
  const used = new Set<string>();

  const listed = species.map((s) => {
    const key =
      (s.scientificName && byScientific.get(photoKey(s.scientificName))) || photoKey(s.commonName);
    const photo = photos.get(key);
    if (!photo) return s;
    used.add(key);
    if (s.image?.src) return s; // a photo from the data source wins
    return {
      ...s,
      // The outputs often give only the common name; the photo sheet has the scientific one.
      scientificName: s.scientificName || photo.scientificName,
      image: {
        ...s.image,
        src: photo.thumb,
        fullSrc: photo.full,
        alt: s.commonName,
        credit: photo.contributor,
      },
    };
  });

  const extra: SpeciesSummary[] = [];
  for (const [key, photo] of photos) {
    if (used.has(key)) continue;
    extra.push({
      code: `photo:${key}`,
      commonName: photo.name,
      scientificName: photo.scientificName,
      checklists: null,
      image: { src: photo.thumb, fullSrc: photo.full, alt: photo.name, credit: photo.contributor },
    });
  }
  return [...listed, ...extra];
}

/**
 * The photo a species tile shows (the data's own, else the library's) and its
 * photographer; null when the tile shows the illustrated placeholder.
 */
export function tilePhoto(
  species: Pick<SpeciesSummary, 'commonName' | 'scientificName' | 'image'>,
): { src: string; contributor: string | null } | null {
  if (species.image?.src)
    return { src: species.image.src, contributor: species.image.credit ?? null };
  const library = photoForSpecies(species);
  return library ? { src: library.thumb, contributor: library.contributor ?? null } : null;
}

/** Photographers of the tiles in a list, one entry per photo shown (for PhotoRights). */
export const tileCredits = (
  list: Pick<SpeciesSummary, 'commonName' | 'scientificName' | 'image'>[],
) =>
  list
    .map(tilePhoto)
    .filter((p) => p !== null)
    .map((p) => p!.contributor);
