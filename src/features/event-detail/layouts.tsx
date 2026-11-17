import type { ComponentType } from 'react';
import type { LayoutType } from '@/api/types';
import type { EventWithStatus } from '@/hooks/queries';
import { EventHero } from './sections/EventHero';
import { CountAtAGlance } from './sections/CountAtAGlance';
import { StateMapSection } from './sections/StateMapSection';
import { DistrictMapSection } from './sections/DistrictMapSection';
import { CountriesSection } from './sections/CountriesSection';
import { SubEventsSection } from './sections/SubEventsSection';
import { SpeciesHighlights } from './sections/SpeciesHighlights';
import { EventPhotosSection } from './sections/EventPhotosSection';
import { ParticipantsSection } from './sections/ParticipantsSection';
import {
  DayByDaySection,
  DistrictRankingsSection,
  LookingBackSection,
  PartnersSection,
  StoriesSection,
} from './sections/CommonSections';
import type { ResultsQuery } from './sections/Section';

export interface LayoutProps {
  event: EventWithStatus;
  results: ResultsQuery;
}

/** GBBC, Campus Bird Count, Wild Bird Day… (wireframes 3–4). */
function NationalStateMapLayout({ event, results }: LayoutProps) {
  return (
    <>
      <EventHero event={event} />
      <CountAtAGlance event={event} query={results} />
      <DayByDaySection query={results} />
      <StateMapSection event={event} query={results} />
      <DistrictRankingsSection query={results} />
      <LookingBackSection event={event} query={results} title="Trends" />
      <SpeciesHighlights event={event} query={results} />
      <EventPhotosSection event={event} />
      <StoriesSection query={results} />
      <ParticipantsSection event={event} />
      <PartnersSection event={event} />
    </>
  );
}

/** Himalayan Bird Count (wireframe 2). */
function MultiCountryLayout({ event, results }: LayoutProps) {
  return (
    <>
      <EventHero event={event} />
      <CountAtAGlance event={event} query={results} />
      <DayByDaySection query={results} />
      <CountriesSection event={event} query={results} />
      <DistrictRankingsSection query={results} />
      <SpeciesHighlights event={event} query={results} />
      <EventPhotosSection event={event} />
      <StoriesSection query={results} />
      <LookingBackSection event={event} query={results} />
      <ParticipantsSection event={event} />
      <PartnersSection event={event} />
    </>
  );
}

/** Onam Bird Count and other single-state counts (wireframe 5). */
function StateDistrictMapLayout({ event, results }: LayoutProps) {
  return (
    <>
      <EventHero event={event} />
      <CountAtAGlance event={event} query={results} />
      <DayByDaySection query={results} />
      <DistrictMapSection event={event} query={results} />
      <DistrictRankingsSection query={results} />
      <SpeciesHighlights event={event} query={results} />
      <EventPhotosSection event={event} />
      <StoriesSection query={results} />
      <LookingBackSection event={event} query={results} />
      <ParticipantsSection event={event} />
      <PartnersSection event={event} />
    </>
  );
}

/**
 * Bihu Bird Count: festival overview and sub-events (wireframe 6). The
 * cumulative sections show only when the festival has results of its own.
 */
function ParentWithSubeventsLayout({ event, results }: LayoutProps) {
  if (event.hasResults === false) {
    return (
      <>
        <EventHero event={event} subtitle={event.tagline} />
        <SubEventsSection event={event} />
        <EventPhotosSection event={event} />
        <ParticipantsSection event={event} />
        <PartnersSection event={event} />
      </>
    );
  }
  return (
    <>
      <EventHero event={event} subtitle={event.tagline} />
      <SubEventsSection event={event} />
      <CountAtAGlance event={event} query={results} />
      <DayByDaySection query={results} />
      <LookingBackSection event={event} query={results} />
      <EventPhotosSection event={event} />
      <StoriesSection query={results} />
      <ParticipantsSection event={event} />
      <PartnersSection event={event} />
    </>
  );
}

/**
 * One template, four variants. To add a variant: add a LayoutType in
 * api/types.ts, compose sections here, and register it below.
 */
export const LAYOUTS: Record<LayoutType, ComponentType<LayoutProps>> = {
  'national-state-map': NationalStateMapLayout,
  'multi-country': MultiCountryLayout,
  'state-district-map': StateDistrictMapLayout,
  'parent-with-subevents': ParentWithSubeventsLayout,
};
