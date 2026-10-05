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
  width: number;
  height: number;
}

export const HOME_BANNER_PHOTO: CreditedPhoto = {
  src: '/images/indian-roller-bandhavgarh.webp',
  alt: 'An Indian Roller standing on grassland, its turquoise and lilac plumage catching the light',
  caption: 'Indian Roller, Bandhavgarh National Park',
  author: 'Bernard Gagnon',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl:
    'https://commons.wikimedia.org/wiki/File:Indian_roller_in_Bandhavgarh_National_Park_02.jpg',
  width: 1400,
  height: 933,
};

export const HORNBILL_PHOTO: CreditedPhoto = {
  src: '/images/great-hornbill-valparai.webp',
  alt: 'A Great Hornbill with its yellow-and-orange casque, perched in a tree at Valparai',
  caption: 'Great Hornbill, Valparai, Western Ghats (Tamil Nadu)',
  author: 'Rohitjahnavi',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl:
    'https://commons.wikimedia.org/wiki/File:Great_Hornbill_(Buceros_bicornis)_Valparai_Spondias_pinnata_DSCN3999,_Western_Ghats,_Tamil_Nadu,_India_01.jpg',
  width: 960,
  height: 720,
};
