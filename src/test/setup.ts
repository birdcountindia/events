import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});

// jsdom lacks matchMedia, ResizeObserver and IntersectionObserver.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver;
globalThis.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver;

// Data comes from the generated pipeline outputs in public/data/bci and
// public/data/event-photos.json (see
// scripts/bci-data). In tests, fetch reads those files from disk.
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const path = url.replace(/^https?:\/\/[^/]+/, '');
  if (!path.startsWith('/data/bci/') && path !== '/data/event-photos.json') {
    return realFetch(input, init);
  }
  // Node APIs, typed loosely: this file is compiled with the browser tsconfig.
  const fs = (await import('node:fs' as string)) as {
    existsSync: (file: string) => boolean;
    readFileSync: (file: string, encoding: 'utf8') => string;
  };
  const { existsSync, readFileSync } = fs;
  const cwd = (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
  const file = `${cwd}/public${decodeURIComponent(path.split('?')[0] ?? '')}`;
  if (!existsSync(file)) return new Response('Not found', { status: 404 });
  return new Response(readFileSync(file, 'utf8'), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}) as typeof fetch;
