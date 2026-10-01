import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import { RouteError } from './RouteError';

// Route-level code splitting: each page is its own chunk.
const HomePage = lazy(() => import('@/features/home/HomePage'));
const EventsPage = lazy(() => import('@/features/events/EventsPage'));
const EventDetailPage = lazy(() => import('@/features/event-detail/EventDetailPage'));
const EventResultsPage = lazy(() => import('@/features/results/EventResultsPage'));
const ResultsIndexPage = lazy(() => import('@/features/results/ResultsIndexPage'));
const SpeciesPage = lazy(() => import('@/features/species/SpeciesPage'));
const ExploreDataPage = lazy(() => import('@/features/explore-data/ExploreDataPage'));
const AboutPage = lazy(() => import('@/features/about/AboutPage'));
const NotFoundPage = lazy(() => import('@/features/not-found/NotFoundPage'));

export const routes = [
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/:slug', element: <EventDetailPage /> },
      { path: 'events/:slug/results', element: <EventResultsPage /> },
      { path: 'results', element: <ResultsIndexPage /> },
      { path: 'species', element: <SpeciesPage /> },
      { path: 'explore-data', element: <ExploreDataPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
