import { expect, test } from '@playwright/test';

test.describe('home', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`loads in the ${theme} theme`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('bci-theme', t), theme);
      await page.goto('/');
      await expect(
        page.getByRole('heading', { level: 1, name: /count birds. share lists/i }),
      ).toBeVisible();
      await expect(page.getByRole('img', { name: /two asian green bee-eaters/i })).toBeVisible();
      await expect(page.getByRole('link', { name: /explore events/i }).first()).toBeVisible();
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*dark).*$/);
      await expect(page.getByRole('heading', { name: /featured events/i })).toBeVisible();
      await expect(
        page
          .locator('section[aria-labelledby="featured-title"] article')
          .filter({ hasText: 'Onam Bird Count 2026' }),
      ).toBeVisible();
    });
  }

  test('theme toggle persists across reloads without a flash', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('switch', { name: /dark theme/i }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    // The inline script applies the class before React mounts.
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      true,
    );
  });

  test('"/" focuses global search and suggestions navigate', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await page.keyboard.type('lapwing');
    await page.getByRole('option', { name: /red-wattled lapwing/i }).click();
    await expect(page).toHaveURL(/\/species\?q=Red-wattled/);
    await expect(page.getByRole('searchbox', { name: /search species/i })).toHaveValue(
      'Red-wattled Lapwing',
    );
  });
});

test.describe('events explorer', () => {
  test('search and filters are URL-synced and can show an empty state', async ({ page }) => {
    await page.goto('/events');
    await page.getByRole('searchbox', { name: /search for an event/i }).fill('onam');
    await expect(page).toHaveURL(/q=onam/);
    // Two Onam editions in the outputs: 2025 and 2026.
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(2);
    await expect(page.getByRole('link', { name: 'Onam Bird Count 2026' })).toBeVisible();

    await page.getByText('Upcoming', { exact: true }).click();
    await expect(page).toHaveURL(/status=upcoming/);
    await expect(page.getByText(/nothing here yet/i)).toBeVisible();

    await page
      .getByRole('button', { name: /clear filters/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/events$/);
    await expect(page.getByRole('status').filter({ hasText: /\d+ events/ })).toContainText(
      '18 events',
    );
  });

  test('month filter includes events that span months', async ({ page }) => {
    // Bihu Bird Count 2026 runs January (Magh) to April (Bohag): it shows in March.
    await page.goto('/events?month=2');
    await expect(page.getByRole('link', { name: 'Bihu Bird Count 2026' })).toBeVisible();
  });
});

test.describe('event detail variants', () => {
  const cases = [
    { slug: 'gbbc-2026', layout: 'national-state-map', marker: /where did people bird/i },
    {
      slug: 'himalayan-bird-count-2026',
      layout: 'multi-country',
      marker: /participating countries/i,
    },
    {
      slug: 'onam-bird-count-2026',
      layout: 'state-district-map',
      marker: /where did people bird/i,
    },
    {
      slug: 'bihu-bird-count-2026',
      layout: 'parent-with-subevents',
      marker: /select a sub-event/i,
    },
  ];
  for (const c of cases) {
    test(`${c.layout} (${c.slug})`, async ({ page }) => {
      await page.goto(`/events/${c.slug}`);
      await expect(page.locator(`[data-layout="${c.layout}"]`)).toBeVisible();
      await expect(page.getByRole('heading', { name: c.marker })).toBeVisible();
      await expect(page.getByRole('navigation', { name: /breadcrumb/i })).toContainText('Events');
    });
  }

  test('selecting a state on the GBBC map updates the panel and URL', async ({ page }) => {
    await page.goto('/events/gbbc-2026');
    await page.locator('[data-region="IN-UK"]').click();
    await expect(page).toHaveURL(/region=IN-UK/);
    await expect(page.getByRole('heading', { level: 3, name: 'Uttarakhand' })).toBeVisible();
  });

  test('Bihu sub-event navigation', async ({ page }) => {
    await page.goto('/events/bihu-bird-count-2026');
    await page.getByRole('link', { name: /bohag bihu bird count/i }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: /bohag bihu bird count 2026/i }),
    ).toBeVisible();
    await page.getByRole('link', { name: /part of bihu bird count 2026/i }).click();
    await expect(page.getByRole('heading', { name: /select a sub-event/i })).toBeVisible();
  });
});

test.describe('results', () => {
  test('downloads come from the event’s own output folder', async ({ page }) => {
    await page.goto('/events/gbbc-2026/results');
    await expect(page.locator('[data-congratulations]')).toContainText(
      'Congratulations and thank you to all 7,518 eBirders who took part!',
    );
    const link = page.getByRole('link', {
      name: /overall statistics.*GBBC_2026_stats_overall.xlsx/i,
    });
    await expect(link).toHaveAttribute(
      'href',
      '/outputs/outputs/GBBC/2026/GBBC_2026_stats_overall.xlsx',
    );
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    expect(download.suggestedFilename()).toBe('GBBC_2026_stats_overall.xlsx');
    const { readFileSync } = await import('node:fs');
    expect(
      readFileSync(await download.path())
        .subarray(0, 2)
        .toString(),
    ).toBe('PK'); // XLSX (zip)
    // No JSON files are offered, and they are not served either.
    await expect(page.locator('#download a[href$=".json"]')).toHaveCount(0);
    const res = await page.request.get('/outputs/outputs/GBBC/2026/GBBC_2026_stats_overall.json');
    expect(res.status()).toBe(404);
  });

  test('raw records and participant lists are not offered or served', async ({ page, request }) => {
    await page.goto('/events/gbbc-2026/results#download');
    await expect(page.getByRole('heading', { name: 'Download data' })).toBeVisible();
    await expect(page.getByRole('link', { name: /full_data|participants/i })).toHaveCount(0);
    for (const f of ['GBBC_2026_full_data.csv', 'GBBC_2026_stats_participants.json']) {
      expect((await request.get(`/outputs/outputs/GBBC/2026/${f}`)).status()).toBe(404);
    }
  });

  test('the Bihu festival page has no combined results and points to its counts', async ({
    page,
  }) => {
    await page.goto('/events/bihu-bird-count-2026/results');
    await expect(page.getByText(/each count has its own results/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /magh bihu bird count results/i })).toBeVisible();
  });
});

test('unknown routes show the 404 page', async ({ page }) => {
  await page.goto('/this/does/not/exist');
  await expect(page.getByText('404')).toBeVisible();
  await expect(page.getByRole('link', { name: /back to home/i })).toBeVisible();
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 360, height: 760 } });

  test('drawer navigation works and nothing overflows', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /open navigation/i }).click();
    const drawer = page.getByRole('dialog', { name: /navigation/i });
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: 'Species' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Species' })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
