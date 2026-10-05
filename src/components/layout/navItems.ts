import type { ComponentType, SVGProps } from 'react';
import { BirdIcon, CalendarIcon, ChartIcon, HomeIcon, InfoIcon, MapIcon } from '@/components/icons';

export interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const HOME: NavItem = { to: '/', label: 'Home', icon: HomeIcon };
const EVENTS: NavItem = { to: '/events', label: 'Events', icon: CalendarIcon };
const SPECIES: NavItem = { to: '/species', label: 'Species', icon: BirdIcon };
const RESULTS: NavItem = { to: '/results', label: 'Results', icon: ChartIcon };
const EXPLORE: NavItem = { to: '/explore-data', label: 'Explore Data', icon: MapIcon };
const ABOUT: NavItem = { to: '/about', label: 'About BCI', icon: InfoIcon };

/** Header links, always visible. */
export const PRIMARY_NAV: NavItem[] = [HOME, EVENTS];

/** Sidebar (opened with the ☰ toggle). */
export const SIDEBAR_NAV: NavItem[] = [HOME, EVENTS, SPECIES, RESULTS, EXPLORE, ABOUT];

/** Footer links. */
export const FOOTER_NAV: NavItem[] = [EVENTS, SPECIES, RESULTS, EXPLORE, ABOUT];

/** Home matches only "/", every other item also matches its sub-pages. */
export function isNavActive(to: string, pathname: string): boolean {
  if (to === '/') return pathname === '/';
  return pathname === to || pathname.startsWith(`${to}/`);
}
