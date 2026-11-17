import { expect, test } from '@playwright/test';

// Overlay scrollbars hide page-level overflow; classic ones (as on Windows) show it.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

test.describe('no sideways scrolling of whole pages (classic scrollbars, as on Windows)', () => {
  for (const width of [1280, 390]) {
    test(`pages fit at ${width}px; only carousels and their scrollbars scroll sideways`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const url of [
        '/',
        '/events?view=grid',
        '/events/gbbc-2026',
        '/events/onam-bird-count-2026/results',
        '/events/pongal-bird-count-2026',
      ]) {
        await page.goto(url);
        await expect(page.locator('main h1').first()).toBeVisible();
        await page.waitForLoadState('networkidle');
        const { sw, cw } = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        }));
        expect(sw, url).toBeLessThanOrEqual(cw);
      }
      // The home carousel keeps its own scrollbar.
      await page.goto('/');
      await expect(page.locator('#event-carousel-track')).toHaveCSS('scrollbar-width', 'thin');
    });
  }
});
