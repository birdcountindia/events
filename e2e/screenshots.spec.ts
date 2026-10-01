import { expect, test } from '@playwright/test';

/**
 * Captures reference screenshots into docs/screenshots/ for comparing with the
 * design mockups. Run with: npm run screenshots
 */
const SHOTS = [
  { name: 'home-light', path: '/', theme: 'light', fullPage: false },
  { name: 'home-dark', path: '/', theme: 'dark', fullPage: false },
  { name: 'home-light-full', path: '/', theme: 'light', fullPage: true },
  {
    name: 'event-detail-cbc-light',
    path: '/events/campus-bird-count-2026',
    theme: 'light',
    fullPage: true,
  },
  {
    name: 'event-detail-bihu-dark',
    path: '/events/bihu-bird-count-2026',
    theme: 'dark',
    fullPage: true,
  },
  {
    name: 'event-results-gbbc-light',
    path: '/events/gbbc-2026/results',
    theme: 'light',
    fullPage: true,
  },
  { name: 'events-explorer-dark', path: '/events', theme: 'dark', fullPage: false },
] as const;

for (const shot of SHOTS) {
  test(`screenshot: ${shot.name}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('bci-theme', t), shot.theme);
    await page.goto(shot.path);
    await expect(page.locator('main h1').first()).toBeVisible();
    // Let lazy chunks (map, charts) and count-ups settle.
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `docs/screenshots/${shot.name}.png`, fullPage: shot.fullPage });
  });
}

test('screenshot: home mobile', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  await page.goto('/');
  await expect(page.locator('main h1')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'docs/screenshots/home-mobile-light.png', fullPage: true });
  await page.close();
});
