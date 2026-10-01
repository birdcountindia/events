import type { ComponentType, SVGProps } from 'react';
import { BirdIcon, CalendarIcon, ChartIcon, InfoIcon, MapIcon } from '@/components/icons';

export interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/events', label: 'Events', icon: CalendarIcon },
  { to: '/results', label: 'Results', icon: ChartIcon },
  { to: '/species', label: 'Species', icon: BirdIcon },
  { to: '/explore-data', label: 'Explore Data', icon: MapIcon },
  { to: '/about', label: 'About BCI', icon: InfoIcon },
];
