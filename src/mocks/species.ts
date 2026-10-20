import type { ImageTone, SilhouetteKind, SpeciesStatus } from '@/api/types';

/**
 * Common Indian species used across mock events. Codes follow eBird's style but
 * are illustrative. To show a real photo, set `photo` to an image URL you have
 * the rights to use.
 */
export interface MockSpecies {
  code: string;
  commonName: string;
  scientificName: string;
  /** Relative likelihood of appearing on a checklist (0-1). */
  commonness: number;
  regions?: string[];
  silhouette: SilhouetteKind;
  tone: ImageTone;
  photo: string | null;
}

const s = (
  code: string,
  commonName: string,
  scientificName: string,
  commonness: number,
  silhouette: SilhouetteKind,
  tone: ImageTone,
  regions?: string[],
): MockSpecies => ({
  code,
  commonName,
  scientificName,
  commonness,
  silhouette,
  tone,
  regions,
  photo: null,
});

export const MOCK_SPECIES: MockSpecies[] = [
  s('inpeaf1', 'Indian Peafowl', 'Pavo cristatus', 0.62, 'peacock', 'forest'),
  s('rewlap1', 'Red-wattled Lapwing', 'Vanellus indicus', 0.58, 'wader', 'wetland'),
  s('houcro1', 'House Crow', 'Corvus splendens', 0.55, 'crow', 'sky'),
  s('commyn', 'Common Myna', 'Acridotheres tristis', 0.54, 'perched', 'forest'),
  s('labcro1', 'Large-billed Crow', 'Corvus macrorhynchos', 0.49, 'crow', 'forest'),
  s('rocpig', 'Rock Pigeon', 'Columba livia', 0.47, 'perched', 'sky'),
  s('blakit1', 'Black Kite', 'Milvus migrans', 0.45, 'flying', 'sky'),
  s('revbul', 'Red-vented Bulbul', 'Pycnonotus cafer', 0.44, 'perched', 'forest'),
  s('whtkin2', 'White-throated Kingfisher', 'Halcyon smyrnensis', 0.41, 'kingfisher', 'sky'),
  s('rorpar', 'Rose-ringed Parakeet', 'Psittacula krameri', 0.4, 'perched', 'forest'),
  s('asikoe2', 'Asian Koel', 'Eudynamys scolopaceus', 0.38, 'perched', 'dusk'),
  s('magrob', 'Oriental Magpie-Robin', 'Copsychus saularis', 0.37, 'perched', 'forest'),
  s('bladro1', 'Black Drongo', 'Dicrurus macrocercus', 0.36, 'perched', 'sky'),
  s('spodov', 'Spotted Dove', 'Spilopelia chinensis', 0.34, 'perched', 'wetland'),
  s('pursun3', 'Purple Sunbird', 'Cinnyris asiaticus', 0.33, 'perched', 'mustard'),
  s('eacegr1', 'Eastern Cattle-Egret', 'Ardea coromanda', 0.32, 'wader', 'wetland'),
  s('inpher1', 'Indian Pond-Heron', 'Ardeola grayii', 0.31, 'wader', 'wetland'),
  s('grnbee1', 'Asian Green Bee-eater', 'Merops orientalis', 0.3, 'perched', 'mustard'),
  s('whbwat1', 'White-breasted Waterhen', 'Amaurornis phoenicurus', 0.28, 'wader', 'wetland'),
  s('ashpri1', 'Ashy Prinia', 'Prinia socialis', 0.27, 'perched', 'mustard'),
  s('litegr', 'Little Egret', 'Egretta garzetta', 0.26, 'wader', 'sky'),
  s('copbar1', 'Coppersmith Barbet', 'Psilopogon haemacephalus', 0.25, 'perched', 'forest'),
  s('grecou1', 'Greater Coucal', 'Centropus sinensis', 0.24, 'perched', 'dusk'),
  s('junbab2', 'Jungle Babbler', 'Argya striata', 0.23, 'perched', 'wetland'),
  s('comtai1', 'Common Tailorbird', 'Orthotomus sutorius', 0.22, 'perched', 'forest'),
  s('shikra1', 'Shikra', 'Accipiter badius', 0.21, 'flying', 'sky'),
  s('brakit1', 'Brahminy Kite', 'Haliastur indus', 0.2, 'flying', 'coral', ['South', 'East']),
  s('indrob1', 'Indian Robin', 'Copsychus fulicatus', 0.19, 'perched', 'wetland'),
  s('comkin1', 'Common Kingfisher', 'Alcedo atthis', 0.18, 'kingfisher', 'sky'),
  s('bkhori1', 'Black-hooded Oriole', 'Oriolus xanthornus', 0.16, 'perched', 'mustard'),
  s('indrol2', 'Indian Roller', 'Coracias benghalensis', 0.15, 'perched', 'sky'),
  s('rewbul', 'Red-whiskered Bulbul', 'Pycnonotus jocosus', 0.15, 'perched', 'forest', ['South']),
  s('inghor2', 'Indian Grey Hornbill', 'Ocyceros birostris', 0.13, 'perched', 'wetland'),
  s('paisto1', 'Painted Stork', 'Mycteria leucocephala', 0.11, 'wader', 'coral'),
  s('comsan', 'Common Sandpiper', 'Actitis hypoleucos', 0.1, 'wader', 'wetland'),
  s('woosan', 'Wood Sandpiper', 'Tringa glareola', 0.09, 'wader', 'wetland'),
  s('bkrfla1', 'Black-rumped Flameback', 'Dinopium benghalense', 0.09, 'perched', 'mustard'),
  s('inpafl1', 'Indian Paradise-Flycatcher', 'Terpsiphone paradisi', 0.07, 'perched', 'dusk'),
  s('maghor2', 'Malabar Grey Hornbill', 'Ocyceros griseus', 0.06, 'perched', 'forest', ['South']),
  s('blwthr1', 'Blue Whistling-Thrush', 'Myophonus caeruleus', 0.06, 'perched', 'dusk', [
    'Himalaya',
  ]),
  s('wcrred1', 'White-capped Redstart', 'Phoenicurus leucocephalus', 0.04, 'perched', 'coral', [
    'Himalaya',
  ]),
  s('sarcra1', 'Sarus Crane', 'Antigone antigone', 0.04, 'wader', 'mustard', ['North', 'Central']),
  s('bahgoo', 'Bar-headed Goose', 'Anser indicus', 0.035, 'flying', 'wetland', [
    'North',
    'Himalaya',
  ]),
  s('grehor1', 'Great Hornbill', 'Buceros bicornis', 0.02, 'perched', 'forest', ['South', 'East']),
  s('greadj1', 'Greater Adjutant', 'Leptoptilos dubius', 0.015, 'wader', 'wetland', ['East']),
  s('himmon1', 'Himalayan Monal', 'Lophophorus impejanus', 0.01, 'peacock', 'coral', ['Himalaya']),
];

export function speciesByCode(code: string): MockSpecies | undefined {
  return MOCK_SPECIES.find((sp) => sp.code === code);
}

/**
 * Indicative conservation and distribution status for the mock species
 * (IUCN Red List category, State of India's Birds priority, endemism and
 * migratory status). These are approximate, for UI development only; real
 * values should come from the backend (IUCN / SoIB datasets via EPE).
 */
const S = (
  iucn: SpeciesStatus['iucn'],
  soib: SpeciesStatus['soib'],
  migratory: SpeciesStatus['migratory'],
  endemic: SpeciesStatus['endemic'] = null,
): SpeciesStatus => ({ iucn, soib, migratory, endemic });

export const SPECIES_STATUS: Record<string, SpeciesStatus> = {
  inpeaf1: S('LC', 'Low', 'Resident', 'subcontinent'),
  rewlap1: S('LC', 'Low', 'Resident'),
  houcro1: S('LC', 'Low', 'Resident'),
  commyn: S('LC', 'Low', 'Resident'),
  labcro1: S('LC', 'Low', 'Resident'),
  rocpig: S('LC', 'Low', 'Resident'),
  blakit1: S('LC', 'Low', 'Resident'),
  revbul: S('LC', 'Low', 'Resident'),
  whtkin2: S('LC', 'Low', 'Resident'),
  rorpar: S('LC', 'Low', 'Resident'),
  asikoe2: S('LC', 'Low', 'Resident'),
  magrob: S('LC', 'Low', 'Resident'),
  bladro1: S('LC', 'Low', 'Resident'),
  spodov: S('LC', 'Low', 'Resident'),
  pursun3: S('LC', 'Low', 'Resident'),
  eacegr1: S('LC', 'Low', 'Local migrant'),
  inpher1: S('LC', 'Low', 'Resident'),
  grnbee1: S('LC', 'Low', 'Resident'),
  whbwat1: S('LC', 'Low', 'Resident'),
  ashpri1: S('LC', 'Low', 'Resident', 'subcontinent'),
  litegr: S('LC', 'Low', 'Local migrant'),
  copbar1: S('LC', 'Low', 'Resident'),
  grecou1: S('LC', 'Low', 'Resident'),
  junbab2: S('LC', 'Low', 'Resident', 'subcontinent'),
  comtai1: S('LC', 'Low', 'Resident'),
  shikra1: S('LC', 'Low', 'Resident'),
  brakit1: S('LC', 'Moderate', 'Resident'),
  indrob1: S('LC', 'Low', 'Resident', 'subcontinent'),
  comkin1: S('LC', 'Low', 'Resident'),
  bkhori1: S('LC', 'Low', 'Resident'),
  indrol2: S('LC', 'Moderate', 'Resident'),
  rewbul: S('LC', 'Low', 'Resident'),
  inghor2: S('LC', 'Low', 'Resident', 'subcontinent'),
  paisto1: S('NT', 'Moderate', 'Local migrant'),
  comsan: S('LC', 'Moderate', 'Winter visitor'),
  woosan: S('LC', 'Moderate', 'Winter visitor'),
  bkrfla1: S('LC', 'Low', 'Resident', 'subcontinent'),
  inpafl1: S('LC', 'Low', 'Local migrant'),
  maghor2: S('LC', 'Moderate', 'Resident', 'india'),
  blwthr1: S('LC', 'Low', 'Altitudinal migrant'),
  wcrred1: S('LC', 'Low', 'Altitudinal migrant'),
  sarcra1: S('VU', 'High', 'Resident'),
  bahgoo: S('LC', 'Moderate', 'Winter visitor'),
  grehor1: S('VU', 'High', 'Resident'),
  greadj1: S('EN', 'High', 'Resident'),
  himmon1: S('LC', 'Low', 'Altitudinal migrant'),
};
