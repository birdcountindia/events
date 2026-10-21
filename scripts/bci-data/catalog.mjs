/**
 * Editorial metadata for each event code found under outputs/outputs/.
 *
 * The R outputs carry the numbers, but not every event's display name or
 * which page layout suits it, so those live here. Everything numeric, every
 * date, region and species comes from the outputs (see build.mjs).
 *
 * `verify: true` marks names inferred from the folder code plus the state and
 * dates in the data, not stated in the outputs themselves; confirm them
 * before publishing.
 */

/** @typedef {'main' | 'regional' | 'partner'} Category */
/** @typedef {'national-state-map' | 'multi-country' | 'state-district-map' | 'parent-with-subevents'} Layout */

/**
 * @type {Record<string, {
 *   seriesId: string; name: string; shortName: string; category: Category;
 *   layout: Layout; audience: string; parent?: string; verify?: boolean;
 *   duplicateOf?: string; subEvents?: string[];
 * }>}
 */
export const CATALOG = {
  GBBC: {
    seriesId: 'gbbc',
    name: 'Great Backyard Bird Count',
    shortName: 'GBBC',
    category: 'main',
    layout: 'national-state-map',
    audience: 'Everyone, anywhere in India',
  },
  // Campus Bird Count runs alongside GBBC; its outputs are the GBBC_*_CBC files.
  CBC: {
    seriesId: 'campus-bird-count',
    name: 'Campus Bird Count',
    shortName: 'CBC',
    category: 'main',
    layout: 'national-state-map',
    audience: 'Universities · Colleges · Institutions',
  },
  EBD: {
    seriesId: 'endemic-bird-day',
    name: 'Endemic Bird Day', // stated in EBD_*_data.xlsx "Summary text"
    shortName: 'EBD',
    category: 'main',
    layout: 'national-state-map',
    audience: 'Everyone, anywhere in India',
  },
  WBD: {
    seriesId: 'wild-bird-day',
    name: 'Wild Bird Day',
    shortName: 'WBD',
    category: 'main',
    layout: 'national-state-map',
    audience: 'Everyone, anywhere in India',
    verify: true,
  },
  HBC: {
    seriesId: 'himalayan-bird-count',
    name: 'Himalayan Bird Count',
    shortName: 'HBC',
    category: 'partner',
    layout: 'multi-country',
    audience: 'Birders across the Himalaya',
  },
  OBC: {
    seriesId: 'onam-bird-count',
    name: 'Onam Bird Count',
    shortName: 'OBC',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Kerala',
  },
  PBC: {
    seriesId: 'pongal-bird-count',
    name: 'Pongal Bird Count',
    shortName: 'PBC',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Tamil Nadu',
  },
  RBC: {
    seriesId: 'rajo-bird-count',
    name: 'Rajo Bird Count',
    shortName: 'RBC',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Odisha',
    verify: true,
  },
  TEBC: {
    seriesId: 'tokhu-emong-bird-count',
    name: 'Tokhu Emong Bird Count',
    shortName: 'TEBC',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Nagaland',
    verify: true,
  },
  UBC: {
    seriesId: 'uttarakhand-bird-count',
    name: 'Uttarakhand Bird Count',
    shortName: 'UBC',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Uttarakhand',
    verify: true,
  },
  PBBC: {
    seriesId: 'poila-baishakh-bird-count',
    name: 'Poila Baishakh Bird Count',
    shortName: 'PBBC',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in West Bengal',
    verify: true,
  },
  HaBC: {
    seriesId: 'hareli-bird-count',
    name: 'Hareli Bird Count', // stated in HaBC_*_data.xlsx "Summary text"
    shortName: 'HaBC',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Chhattisgarh',
  },
  // Bihu: the festival page links its two counts. The BiBC folder holds the
  // same statistics and species list as BiBC_Bohag, so it isn't shown as a
  // separate (or combined) result.
  BiBC: {
    seriesId: 'bihu-bird-count',
    name: 'Bihu Bird Count',
    shortName: 'BiBC',
    category: 'regional',
    layout: 'parent-with-subevents',
    audience: 'Birders in Assam',
    duplicateOf: 'BiBC_Bohag',
    subEvents: ['BiBC_Magh', 'BiBC_Bohag'],
  },
  BiBC_Magh: {
    seriesId: 'magh-bihu-bird-count',
    name: 'Magh Bihu Bird Count',
    shortName: 'Magh Bihu',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Assam',
    parent: 'BiBC',
  },
  BiBC_Bohag: {
    seriesId: 'bohag-bihu-bird-count',
    name: 'Bohag Bihu Bird Count',
    shortName: 'Bohag Bihu',
    category: 'regional',
    layout: 'state-district-map',
    audience: 'Birders in Assam',
    parent: 'BiBC',
  },
};
