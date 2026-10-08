/**
 * Real photographs used on the site, with the attribution their licences
 * require. Files live in /public/images (resized and converted to WebP).
 * To swap a photo: drop the new file in public/images and update its entry.
 */
export interface CreditedPhoto {
  src: string;
  alt: string;
  /** Short caption shown with the credit. */
  caption: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** How the file differs from the original, if at all (licences ask for this). */
  modified?: string;
  width: number;
  height: number;
}

export const HOME_BANNER_PHOTO: CreditedPhoto = {
  src: '/images/green-bee-eaters-singur.webp',
  alt: 'Two Asian Green Bee-eaters perched one above the other on a thin stem, against a soft golden-green background',
  caption: 'Asian Green Bee-eaters, Singur, West Bengal',
  author: 'Tisha Mukherjee',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  sourceUrl:
    'https://commons.wikimedia.org/wiki/File:Asian_green_bee-eater_in_Singur_October_2024_by_Tisha_Mukherjee_01.jpg',
  modified: 'cropped',
  width: 1200,
  height: 1050,
};

export const HORNBILL_PHOTO: CreditedPhoto = {
  src: '/images/great-hornbill-pakke.webp',
  alt: 'A Great Hornbill perched against a mossy tree trunk in the forest, showing its yellow casque, golden neck and black-and-white tail',
  caption: 'Great Hornbill, Pakke Tiger Reserve, Arunachal Pradesh',
  author: 'Malyasri Bhattacharya',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Great_Hornbill_(Buceros_bicornis).jpg',
  width: 1200,
  height: 795,
};

/** Commissioned/supplied artwork (credited, used with the artist's permission). */
export interface CreditedArtwork {
  src: string;
  alt: string;
  author: string;
  width: number;
  height: number;
}

export const HORNBILLS_ILLUSTRATION: CreditedArtwork = {
  src: '/images/hornbills-illustration-saumitra-deshmukh.webp',
  alt: 'Illustration of two Oriental Pied Hornbills perched among leaves and orange fig fruit, one holding a fig in its bill',
  author: 'Saumitra Deshmukh',
  width: 666,
  height: 900,
};
