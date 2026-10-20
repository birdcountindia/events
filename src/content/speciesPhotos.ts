import { FILES, FULL_DIR, THUMB_DIR } from 'virtual:species-photos';
import type { SpeciesSummary } from '@/api/types';

/**
 * Local species photo library. Each file is named after the species' common
 * name ("Yellow-bellied Fairy-Fantail.jpg") and exists twice: a 480x320
 * thumbnail for grids and a 960x640 version for close-up viewing. The list of
 * files comes from the folders themselves (see vite.config.ts).
 */
export interface SpeciesPhoto {
  /** Species common name, taken from the filename. */
  name: string;
  /** 480x320 image for thumbnails. */
  thumb: string;
  /** 960x640 image, loaded only when the photo is opened. */
  full: string;
}

/** URL for a file in a public folder; spaces, apostrophes etc. are encoded. */
const urlFor = (dir: string, file: string) => `${dir}/${encodeURIComponent(file)}`;

const nameFromFile = (file: string) => file.replace(/\.[^.]+$/, '').trim();

/** Match key that ignores case, spacing and punctuation ("Bee-eater" = "Bee eater"). */
export const photoKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

export function speciesPhotosFrom(files: readonly string[]): Map<string, SpeciesPhoto> {
  const map = new Map<string, SpeciesPhoto>();
  for (const file of files) {
    const name = nameFromFile(file);
    map.set(photoKey(name), {
      name,
      thumb: urlFor(THUMB_DIR, file),
      full: urlFor(FULL_DIR, file),
    });
  }
  return map;
}

export const SPECIES_PHOTOS = speciesPhotosFrom(FILES);

/**
 * Attaches local photos to species by common name, and adds the photographed
 * species that the data source doesn't list yet (no counts or status).
 */
export function withSpeciesPhotos(
  species: SpeciesSummary[],
  photos: Map<string, SpeciesPhoto> = SPECIES_PHOTOS,
): SpeciesSummary[] {
  const used = new Set<string>();
  const listed = species.map((s) => {
    const key = photoKey(s.commonName);
    const photo = photos.get(key);
    if (!photo || s.image?.src) return s;
    used.add(key);
    return {
      ...s,
      image: { ...s.image, src: photo.thumb, fullSrc: photo.full, alt: s.commonName },
    };
  });
  for (const s of species) used.add(photoKey(s.commonName));

  const extra: SpeciesSummary[] = [];
  for (const [key, photo] of photos) {
    if (used.has(key)) continue;
    extra.push({
      code: `photo:${key}`,
      commonName: photo.name,
      scientificName: '',
      checklists: null,
      image: { src: photo.thumb, fullSrc: photo.full, alt: photo.name },
    });
  }
  return [...listed, ...extra];
}
