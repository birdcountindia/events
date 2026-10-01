import type { Partner } from '@/api/types';

/**
 * Illustrative partner list. Regional groups are fictional placeholders;
 * replace with the real partner list from EPE/Google Sheets.
 */
export const PARTNERS = {
  bci: { id: 'bci', name: 'Bird Count India', role: 'Organiser' },
  ebird: { id: 'ebird', name: 'eBird India', role: 'Data platform' },
  ncf: { id: 'ncf', name: 'Nature Conservation Foundation', role: 'Host organisation' },
  campusNet: { id: 'campus-net', name: 'Campus Birders Network', role: 'Campus outreach' },
  keralaCollective: {
    id: 'kerala-collective',
    name: 'Kerala Birders Collective',
    role: 'State coordination',
  },
  keralaAtlas: {
    id: 'kerala-atlas',
    name: 'Kerala Bird Atlas Volunteers',
    role: 'District coordinators',
  },
  assamForum: { id: 'assam-forum', name: 'Assam Bird Watchers’ Forum', role: 'State coordination' },
  brahmaputraClub: {
    id: 'brahmaputra-club',
    name: 'Brahmaputra Nature Club',
    role: 'Field partner',
  },
  himalayanNet: {
    id: 'himalayan-net',
    name: 'Himalayan Birding Network',
    role: 'Regional coordination',
  },
  bhutanBirders: { id: 'bhutan-birders', name: 'Bhutan Birding Circle', role: 'Country partner' },
  nepalBirders: { id: 'nepal-birders', name: 'Nepal Bird Watchers Group', role: 'Country partner' },
  uttarakhandForum: {
    id: 'uk-forum',
    name: 'Uttarakhand Birders Forum',
    role: 'State coordination',
  },
  schoolsProgramme: { id: 'schools', name: 'Nature Education Schools Programme', role: 'Outreach' },
  karnatakaCircle: { id: 'ka-circle', name: 'Karnataka Bird Circle', role: 'State coordination' },
  womenInBirding: { id: 'women-birding', name: 'Women in Birding India', role: 'Walk leaders' },
  rollerWatch: { id: 'roller-watch', name: 'Roller Watch Volunteers', role: 'Field partner' },
} satisfies Record<string, Partner>;
