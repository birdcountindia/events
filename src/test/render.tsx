import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/theme/ThemeProvider';

interface Options {
  route?: string;
  /** Route pattern, when the component reads params (e.g. "/events/:slug"). */
  path?: string;
}

/** Renders inside the app's providers with a fresh, non-retrying query cache. */
export function renderWithProviders(ui: ReactElement, { route = '/', path }: Options = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  return render(
    <ThemeProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[route]}>
          {path ? (
            <Routes>
              <Route path={path} element={ui} />
            </Routes>
          ) : (
            ui
          )}
        </MemoryRouter>
      </QueryClientProvider>
    </ThemeProvider>,
  );
}
