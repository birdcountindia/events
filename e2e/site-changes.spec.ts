import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const GENERAL_PAGES = ['/', '/events', '/results', '/species', '/explore-data', '/about'];

test.describe('removed everywhere', () => {
  for (const path of GENERAL_PAGES) {
    test(`no removed UI on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('main h1').first()).toBeVisible();
      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(/better tomorrows/i);
      expect(text).not.toMatch(/hello, birder/i);
      // About BCI is the one general page that lists all partners.
      if (path !== '/about') expect(text).not.toMatch(/partners (and|&) collaborators/i);
      expect(text).not.toMatch(/Checklist data via eBird/i);
      await expect(page.getByRole('button', { name: /^notifications/i })).toHaveCount(0);
      await expect(page.getByRole('button', { name: /^profile$/i })).toHaveCount(0);
    });
  }

  test('home no longer has the map, totals panel or updates', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /events through the year/i })).toBeVisible();
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/where did people bird/i);
    expect(text).not.toMatch(/total events \(all years\)/i);
    expect(text).not.toMatch(/^updates$/im);
  });

  test('explore data no longer explains where the numbers come from', async ({ page }) => {
    await page.goto('/explore-data');
    await expect(page.getByRole('heading', { name: /how results mature/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /where the numbers come from/i })).toHaveCount(
      0,
    );
  });
});

test.describe('navigation', () => {
  test('header and footer both list every section', async ({ page }) => {
    await page.goto('/events');
    const primary = page.getByRole('navigation', { name: 'Primary' });
    await expect(primary.getByRole('link')).toHaveText([
      'Home',
      'Events',
      'Species',
      'Results',
      'Explore Data',
      'About BCI',
    ]);
    await expect(primary.getByRole('link', { name: 'Events' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const footer = page.getByRole('navigation', { name: 'Footer' });
    await expect(footer.getByRole('link')).toHaveText([
      'Events',
      'Species',
      'Results',
      'Explore Data',
      'About BCI',
    ]);
  });

  test('sidebar toggles, highlights the current page and closes on Escape', async ({ page }) => {
    await page.goto('/results');
    const toggle = page.getByRole('button', { name: 'Open navigation' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    const sidebar = page.getByRole('dialog', { name: 'Navigation' });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText([
      'Home',
      'Events',
      'Species',
      'Results',
      'Explore Data',
      'About BCI',
    ]);
    await expect(sidebar.getByRole('link', { name: 'Results' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.keyboard.press('Escape');
    await expect(sidebar).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('BCI logo + info appear only in the header and footer, not mid-page', async ({ page }) => {
    for (const path of ['/events', '/about']) {
      await page.goto(path);
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(
        page.getByRole('banner').getByRole('img', { name: /^Bird Count India/ }),
      ).toBeVisible();
      // (Bird Count India's partner tile, listed as a partner of some counts, is the exception.)
      await expect(
        page.locator(
          'main img[alt^="Bird Count India"]:not(#partners img, [aria-labelledby="partners-title"] img)',
        ),
      ).toHaveCount(0);
      const footer = page.getByRole('contentinfo');
      await expect(footer.getByRole('img', { name: /^Bird Count India/ })).toBeVisible();
      await expect(footer.getByText(/collaborative partnership/)).toBeVisible();
    }
  });
});

test('header and footer logos link to birdcount.in; sidebar logo stays on the dashboard', async ({
  page,
}) => {
  await page.goto('/events');
  const headerLogo = page
    .getByRole('banner')
    .getByRole('link', { name: /opens birdcount.in in a new tab/i });
  await expect(headerLogo).toHaveAttribute('href', 'https://birdcount.in/');
  await expect(headerLogo).toHaveAttribute('target', '_blank');
  await expect(headerLogo).toHaveAttribute('rel', /noopener/);
  const footerLogo = page
    .getByRole('contentinfo')
    .getByRole('link', { name: /opens birdcount.in in a new tab/i });
  await expect(footerLogo).toHaveAttribute('href', 'https://birdcount.in/');
  await expect(footerLogo).toHaveAttribute('target', '_blank');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const sidebarLogo = page
    .getByRole('dialog', { name: 'Navigation' })
    .getByRole('link', { name: 'Bird Count India, home' });
  await expect(sidebarLogo).toHaveAttribute('href', '/');
});

test.describe('Out in the field carousel', () => {
  test('Featured events come first, then the photo banner, this carousel and the year', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /events through the year/i })).toBeVisible();
    const headings = await page.locator('main h1, main h2').allInnerTexts();
    const at = (re: RegExp) => headings.findIndex((h) => re.test(h));
    expect(at(/featured events/i)).toBe(0);
    expect(at(/featured events/i)).toBeLessThan(at(/count birds/i));
    expect(at(/out in the field/i)).toBeLessThan(at(/events through the year/i));
  });

  test('arrows and the filmstrip change the photo, with event and credit shown', async ({
    page,
  }) => {
    // Freeze time so auto-rotation cannot move the slide mid-test.
    await page.clock.install();
    await page.goto('/');
    const slide = page.locator('#moments-slide');
    await expect(slide).toHaveAttribute('aria-label', /^1 of 5/);
    await expect(slide.getByRole('link', { name: 'GBBC 2026' })).toBeVisible();
    await expect(slide.getByRole('link', { name: 'P. Jeganathan' })).toBeVisible();
    await page.getByRole('button', { name: 'Next photo' }).first().click();
    await expect(slide).toHaveAttribute('aria-label', /^2 of 5/);
    await page.getByRole('button', { name: /Show photo 3: OBC 2026/ }).click();
    await expect(slide).toHaveAttribute('aria-label', /^3 of 5/);
    // The active card is now the pause control, so it names the slideshow.
    await expect(
      page.getByRole('button', { name: /^(Pause|Play) slideshow \(showing photo 3: OBC 2026/ }),
    ).toBeVisible();
    await expect(slide.getByRole('link', { name: 'View event' })).toHaveAttribute(
      'href',
      '/events/onam-bird-count-2026',
    );
    await page.getByRole('button', { name: 'Previous photo' }).first().click();
    await page.getByRole('button', { name: 'Previous photo' }).first().click();
    await page.getByRole('button', { name: 'Previous photo' }).first().click();
    await expect(slide).toHaveAttribute('aria-label', /^5 of 5/);
  });

  test('auto-rotates through every photo every 7 seconds, even on hover and after clicks', async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto('/');
    const slide = page.locator('#moments-slide');
    await expect(slide).toHaveAttribute('aria-label', /^1 of 5/);
    // Still on photo 1 well before 7 s (margin for real page-load time), then advances.
    await page.clock.runFor(5000);
    await expect(slide).toHaveAttribute('aria-label', /^1 of 5/);
    await page.clock.runFor(2200);
    await expect(slide).toHaveAttribute('aria-label', /^2 of 5/);
    // Hovering does not stop it.
    await slide.hover();
    await page.clock.runFor(7100);
    await expect(slide).toHaveAttribute('aria-label', /^3 of 5/);
    // Clicking an arrow restarts the timer but keeps rotating.
    await page.getByRole('button', { name: 'Next photo' }).filter({ visible: true }).click();
    await expect(slide).toHaveAttribute('aria-label', /^4 of 5/);
    await page.clock.runFor(7100);
    await expect(slide).toHaveAttribute('aria-label', /^5 of 5/);
    // Cycles through all five and wraps round.
    await page.clock.runFor(7100);
    await expect(slide).toHaveAttribute('aria-label', /^1 of 5/);
  });

  test('rotating never scrolls the page', async ({ browser }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 375, height: 800 },
    ]) {
      const page = await browser.newPage({ viewport });
      await page.clock.install();
      await page.goto('/');
      await expect(page.locator('#moments-slide')).toBeVisible();
      // Let late sections (photos, panels, the data note) finish so the page stops growing.
      await page.waitForLoadState('networkidle');
      await expect(page.locator('[data-disclaimer="data"]')).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(300);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const before = await page.evaluate(() => window.scrollY);
      expect(before).toBeGreaterThan(500);
      await page.clock.runFor(7100 * 4);
      await expect(page.locator('#moments-slide')).toHaveAttribute('aria-label', /^5 of 5/);
      expect(await page.evaluate(() => window.scrollY)).toBe(before);
      await page.close();
    }
  });

  test('the filmstrip row follows the active card on phones', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
    await page.clock.install();
    await page.goto('/');
    const strip = page.getByRole('list', { name: 'Choose a photo' });
    await expect(strip).toBeVisible();
    await page.clock.runFor(7100 * 4);
    await expect(page.locator('#moments-slide')).toHaveAttribute('aria-label', /^5 of 5/);
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
    await page.close();
  });

  test('the active card pauses and resumes the rotation', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const slide = page.locator('#moments-slide');
    await page.getByRole('button', { name: /^Pause slideshow/ }).click();
    await page.clock.runFor(30000);
    await expect(slide).toHaveAttribute('aria-label', /^1 of 5/);
    await page.getByRole('button', { name: /^Play slideshow/ }).click();
    await page.clock.runFor(7100);
    await expect(slide).toHaveAttribute('aria-label', /^2 of 5/);
  });

  test('arrows sit at the bottom on phones', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
    await page.goto('/');
    const next = page.getByRole('button', { name: 'Next photo' }).filter({ visible: true });
    await expect(next).toHaveCount(1);
    const slideBox = await page.locator('#moments-slide').boundingBox();
    const arrowBox = await next.boundingBox();
    expect(arrowBox?.y ?? 0).toBeGreaterThan((slideBox?.y ?? 0) + (slideBox?.height ?? 0));
    await page.close();
  });
});

test.describe('home carousel', () => {
  test('arrows page through event cards', async ({ page }) => {
    await page.goto('/');
    const track = page.locator('#event-carousel-track');
    await expect(track.getByRole('group').first()).toBeVisible();
    const prev = page.getByRole('button', { name: 'Previous events' });
    const next = page.getByRole('button', { name: 'Next events' });
    await expect(prev).toBeDisabled();
    await next.click();
    await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(prev).toBeEnabled();
    const card = track.getByRole('group').first();
    await expect(card.getByRole('link', { name: /view event/i })).toBeVisible();
  });
});

test.describe('page features', () => {
  test('species can be sorted by least reported', async ({ page }) => {
    await page.goto('/species');
    const names = () => page.locator('main ul > li figcaption > span:first-child').allInnerTexts();
    await expect(page.locator('main figcaption').first()).toBeVisible();
    const most = await names();
    await page.getByLabel('Sort by').selectOption('least');
    await expect(page).toHaveURL(/sort=least/);
    await expect(page.locator('main figcaption').first()).not.toHaveText(most[0]!);
    const least = await names();
    // Least reported starts with species recorded in a single count; most reported
    // with those recorded in every count. No overlap on the first page.
    expect(least.filter((n) => most.includes(n))).toEqual([]);
    // Tiles no longer show a checklist count.
    await expect(page.locator('main figcaption').first()).not.toContainText(/\d{2,}/);
  });

  test('species gallery: 50 small thumbnails per page, full size only when opened', async ({
    page,
  }) => {
    const photoRequests: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/images/cropped_')) photoRequests.push(decodeURIComponent(r.url()));
    });
    await page.goto('/species');
    const tiles = page.locator('main ul > li figure');
    await expect(tiles).toHaveCount(50);
    await expect(page.getByRole('status')).toContainText('showing 1–50');

    const thumb = page.getByRole('button', { name: /^Enlarge photo:/ }).first();
    await expect(thumb.locator('img')).toHaveAttribute('src', /cropped_480x320\/.+\.jpg$/);
    expect(photoRequests.some((u) => u.includes('960x640'))).toBe(false);

    const pages = page.getByRole('navigation', { name: 'Species pages' });
    await pages.getByRole('button', { name: 'Page 2', exact: true }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByRole('status')).toContainText('showing 51–100');
    await expect(pages.getByRole('button', { name: 'Page 2', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );

    // Opening a photo loads the matching 960x640 file (same filename).
    const tile = page.getByRole('button', { name: /^Enlarge photo:/ }).nth(1);
    const name = (await tile.getAttribute('aria-label'))!.replace('Enlarge photo: ', '');
    const thumbSrc = (await tile.locator('img').getAttribute('src'))!;
    // Thumbnails carry no credit label; the enlarged view does.
    await expect(tile.locator('[data-photo-credit]')).toHaveCount(0);
    await tile.click();
    const dialog = page.getByRole('dialog', { name: new RegExp(`^Photo .*: ${name}$`) });
    // (The thumbnail may sit behind it, unnamed, until the large file arrives.)
    await expect(dialog.getByRole('img', { name, exact: true })).toHaveAttribute(
      'src',
      thumbSrc.replace('cropped_480x320/cropped_480x320', 'cropped_960x640/cropped_960x640'),
    );
    await expect(dialog.locator('[data-photo-credit]')).toHaveText(/ \/ Macaulay Library$/);
    // The details panel beside the photo.
    await expect(dialog.getByRole('heading', { name, level: 2 })).toBeVisible();
    await expect(dialog.getByText('Reporting frequency', { exact: true })).toBeVisible();
    await expect(dialog.getByText('of checklists in GBBC 2026')).toBeVisible();
    for (const term of ['IUCN Red List', 'SoIB priority', 'Endemic', 'Migratory status']) {
      await expect(dialog.getByRole('term').filter({ hasText: term })).toBeVisible();
    }
    await expect(dialog.getByRole('link', { name: /eBird species page/ })).toHaveAttribute(
      'href',
      /^https:\/\/ebird\.org\/species\//,
    );
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // A new search goes back to page 1; names with hyphens resolve to their files.
    await page.getByRole('searchbox', { name: /search species/i }).fill('Fairy-Fantail');
    await expect(page).not.toHaveURL(/page=/);
    await expect(
      page
        .getByRole('button', { name: 'Enlarge photo: Yellow-bellied Fairy-Fantail' })
        .locator('img'),
    ).toHaveAttribute('src', /Yellow-bellied%20Fairy-Fantail\.jpg$/);
    const fantail = page.locator('main figure').first();
    // Tiles: no label on the photo, no scientific name, no credit line.
    await expect(fantail.locator('[data-photo-credit]')).toHaveCount(0);
    await expect(fantail).not.toContainText('Chelidorhynx');
    await expect(fantail).not.toContainText('Rajkumar Das');
    // Enlarged: "Photographer / Macaulay Library" in the bottom-left corner of the photo.
    await fantail.getByRole('button', { name: /^Enlarge photo:/ }).click();
    const big = page.getByRole('dialog');
    const label = big.locator('[data-photo-credit]');
    await expect(label).toHaveText('Rajkumar Das / Macaulay Library');
    await expect(label).toHaveAttribute('aria-hidden', 'true');
    await expect(label).toHaveCSS('pointer-events', 'none');
    const [img, tag] = await Promise.all([
      // The photo itself (the panel's conservation logos are images too).
      big.getByRole('img', { name: 'Yellow-bellied Fairy-Fantail', exact: true }).boundingBox(),
      label.boundingBox(),
    ]);
    expect(tag!.x).toBeGreaterThanOrEqual(img!.x);
    expect(tag!.x + tag!.width).toBeLessThan(img!.x + img!.width / 2 + tag!.width);
    expect(tag!.y + tag!.height).toBeLessThanOrEqual(img!.y + img!.height);
    expect(tag!.y).toBeGreaterThan(img!.y + img!.height / 2);
    // The panel names the species in full and states the credit once, in text.
    await expect(big.getByText('Chelidorhynx hypoxanthus')).toBeVisible();
    await expect(
      big.locator('section p').filter({ hasText: 'Rajkumar Das / Macaulay Library' }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('main')).not.toContainText(/undefined|null/);
  });

  test('species: event from the dropdown, search by species name only, sort by status', async ({
    page,
  }) => {
    await page.goto('/species');
    await expect(page.locator('main figcaption').first()).toBeVisible();
    await page.getByLabel('Event', { exact: true }).selectOption('himalayan-bird-count-2026');
    await expect(
      page.getByRole('status').filter({ hasText: /recorded at HBC 2026/ }),
    ).toBeVisible();
    // The search box doesn't match event names any more.
    await page.getByLabel('Event', { exact: true }).selectOption('all');
    await page.getByRole('searchbox', { name: /search species/i }).fill('Onam');
    await expect(page.getByText('No birds found')).toBeVisible();
    // Satyr Tragopan appears in HBC_2026_speclist.json.
    await page.getByRole('searchbox', { name: /search species/i }).fill('Tragopan');
    await expect(page.locator('main').getByText('Satyr Tragopan', { exact: true })).toBeVisible();
    await page.getByRole('searchbox', { name: /search species/i }).fill('');
    const select = page.getByLabel('Sort by');
    await expect(select.locator('option')).toHaveText([
      'Most reported',
      'Least reported',
      'Name (A–Z)',
      'IUCN Red List',
      'SoIB priority',
      'Endemic',
      'Migratory',
    ]);
    const first = page.locator('main figcaption').first();
    await select.selectOption('iucn');
    await expect(page).toHaveURL(/sort=iucn/);
    await expect(first).toContainText('IUCN: Critically Endangered');
    await select.selectOption('soib');
    await expect(first).toContainText('SoIB: High priority');
    await select.selectOption('endemic');
    await expect(first).toContainText('Endemic to India');
    await select.selectOption('migratory');
    await expect(first).toContainText('Winter Migrant');
    // A species not on the India checklist is not given a classification.
    await page.getByRole('searchbox', { name: /search species/i }).fill('Spiny Babbler');
    await expect(first).toContainText('Classification unavailable');
  });

  test('About BCI downloads raw data as CSV and shows the credited hornbill', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('img', { name: /great hornbill/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Malyasri Bhattacharya' })).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download Raw Data (CSV)' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('bci-raw-data.csv');
    const csv = readFileSync(await download.path(), 'utf8');
    expect(csv).toContain('Event,Slug,Category');
    expect(csv).toContain('Great Backyard Bird Count 2026,gbbc-2026,main');
    expect(csv.split('\r\n').length).toBeGreaterThan(100);
  });

  test('individual event pages keep Partners and Collaborators', async ({ page }) => {
    await page.goto('/events/onam-bird-count-2026');
    await expect(page.getByRole('heading', { name: /partners and collaborators/i })).toBeVisible();
    // Only this count's logos, with no names or captions beside them.
    const section = page.locator('#partners');
    const panels = section.locator('[data-partner-logos] > li');
    await expect(panels).toHaveCount(1);
    await expect(
      panels.first().getByRole('img', { name: 'Kerala Bird Monitoring' }),
    ).toHaveAttribute('src', '/images/Partners%20and%20Collaborators%20logos/logos/KBM.png');
    await expect(panels.first()).toHaveText('');
    await expect(section).not.toContainText('WWF');
  });

  test('partner logos: each event shows only its own, logo only, in square panels', async ({
    page,
  }) => {
    // Twelve event pages in one test.
    test.slow();
    const broken: string[] = [];
    page.on('response', (r) => {
      if (r.url().includes('Partners%20and') && r.status() >= 400) broken.push(r.url());
    });
    const expected: Record<string, string[]> = {
      'gbbc-2026': ['FES', 'WWF', 'BCI'],
      'wild-bird-day-2025': ['BCI'],
      'endemic-bird-day-2026': ['BCI'],
      'himalayan-bird-count-2026': ['RSFPON', 'BCN', 'BCI'],
      'tokhu-emong-bird-count-2025': ['EWN', 'FABMITH'],
      'bihu-bird-count-2026': ['ABMN'],
      'magh-bihu-bird-count-2026': ['ABMN'],
      'pongal-bird-count-2026': ['TBN'],
      'poila-baishakh-bird-count-2026': ['BS'],
      'rajo-bird-count-2026': ['TBBW', 'NZP', 'MM'],
      'uttarakhand-bird-count-2025': ['TT', 'DNW'],
      'hareli-bird-count-2026': ['BAWOC', 'FES'],
    };
    for (const [slug, files] of Object.entries(expected)) {
      await page.goto('/events/' + slug);
      const panels = page.locator('#partners [data-partner-logos] > li');
      await expect(panels).toHaveCount(files.length);
      const srcs = await panels
        .locator('img')
        .evaluateAll((els) =>
          els.map((e) => decodeURIComponent(e.getAttribute('src')!).split('/').pop()),
        );
      expect(srcs, slug).toEqual(files.map((f) => `${f}.png`));
      await expect(panels.first()).toHaveText('');
      // Square panels, and the logo kept whole (contain, never stretched).
      const box = (await panels.first().boundingBox())!;
      expect(Math.abs(box.width - box.height)).toBeLessThan(1);
      await expect(panels.first().locator('img')).toHaveCSS('object-fit', 'contain');
    }
    // Collaborators marked in red never appear.
    await page.goto('/events/hareli-bird-count-2026');
    await expect(page.locator('#partners')).not.toContainText(/Forest Department|WWF/);
    await expect(page.locator('#partners img[src*="WWF"]')).toHaveCount(0);
    expect(broken).toEqual([]);
  });

  test('event pages end with their own partners and have no Explore the data section', async ({
    page,
  }) => {
    for (const slug of [
      'onam-bird-count-2026',
      'gbbc-2026',
      'himalayan-bird-count-2026',
      'bihu-bird-count-2026',
    ]) {
      await page.goto('/events/' + slug);
      await expect(page.locator('#partners')).toBeVisible();
      await expect(page.locator('#explore-data')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: /explore the data/i })).toHaveCount(0);
      // Partners close the event's own sections; only the glossary and data note follow.
      const ids = await page
        .locator('article > section')
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids.slice(-2)).toEqual(['partners', 'glossary']);
    }
  });

  test('an event not on the partner sheet says so, with no logos invented', async ({ page }) => {
    await page.goto('/events/campus-bird-count-2026');
    const section = page.locator('#partners');
    await expect(section.getByText(/haven’t been listed yet/)).toBeVisible();
    await expect(section.locator('img')).toHaveCount(0);
  });

  test('About BCI ends with all partners and collaborators', async ({ page }) => {
    await page.goto('/about');
    const heading = page.getByRole('heading', { name: /partners and collaborators/i });
    await expect(heading).toBeVisible();
    const section = page.locator('section[aria-labelledby="partners-title"]');
    // Every logo across the counts, each once, logo only.
    const panels = section.locator('[data-partner-logos] > li');
    await expect(panels).toHaveCount(18);
    const srcs = await panels
      .locator('img')
      .evaluateAll((els) => els.map((e) => e.getAttribute('src')));
    expect(new Set(srcs).size).toBe(18);
    await expect(section.locator('[data-partner-logos]')).toHaveText('');
    // It is the last section on the page.
    expect(await page.locator('main section').last().getAttribute('aria-labelledby')).toBe(
      'partners-title',
    );
  });
});

test('the Events page has a calendar view with every count on its dates', async ({ page }) => {
  await page.goto('/events?view=calendar');
  await expect(page.getByRole('heading', { name: '2026', level: 2 })).toBeVisible();
  const august = page.locator('li').filter({ has: page.getByRole('heading', { name: /^August/ }) });
  await expect(august.getByRole('link', { name: 'OBC 2026' })).toHaveAttribute(
    'href',
    '/events/onam-bird-count-2026',
  );
  await expect(august).toContainText('21–24 August 2026');
  // Magh Bihu (14–17 Jan) and PBC (15–18 Jan) overlap: those days split diagonally.
  const january = page
    .locator('li')
    .filter({ has: page.getByRole('heading', { name: /^January/ }) });
  const shared = january.locator('[data-events="2"]');
  await expect(shared).toHaveCount(3);
  expect(await shared.first().evaluate((el) => getComputedStyle(el).backgroundImage)).toContain(
    'linear-gradient',
  );
  await page.getByRole('button', { name: 'Previous year' }).click();
  await expect(page.getByRole('heading', { name: '2025', level: 2 })).toBeVisible();
});

test('species link to SoIB (or Birds of the World) and eBird; places link to eBird', async ({
  page,
}) => {
  await page.goto('/species?q=House%20Sparrow');
  const tile = page.locator('main figure').filter({ hasText: 'House Sparrow' }).first();
  await expect(tile.getByRole('link', { name: /SoIB factsheet/ })).toHaveAttribute(
    'href',
    'https://stateofindiasbirds.in/species/houspa/',
  );
  await expect(tile.getByRole('link', { name: /eBird/ })).toHaveAttribute(
    'href',
    'https://ebird.org/species/houspa/IN',
  );
  await page.goto('/events/onam-bird-count-2026');
  await expect(page.getByRole('link', { name: /Kerala on eBird/ })).toHaveAttribute(
    'href',
    'https://ebird.org/region/IN-KL',
  );
});

test('count at a glance: three headline numbers in K/M, the rest below', async ({ page }) => {
  await page.goto('/events/gbbc-2026');
  const glance = page.locator('#glance');
  await expect(glance.getByText('7.5K', { exact: true })).toBeVisible();
  await expect(glance.getByText('7,518', { exact: true })).toBeVisible();
  await expect(glance.getByRole('heading', { name: 'More numbers' })).toBeVisible();
  await expect(glance.getByText('806.1K', { exact: true })).toBeVisible();
});

test('district rankings rank by the chosen figure, with ties sharing a rank', async ({ page }) => {
  await page.goto('/events/onam-bird-count-2026');
  const section = page.locator('#district-rankings');
  const first = section.locator('tbody tr').first();
  // OBC_2026_stats.json: Thiruvananthapuram has the most checklists (405).
  await expect(first).toContainText('Thiruvananthapuram');
  await expect(first).toContainText('405');
  await section.getByRole('button', { name: 'eBirders' }).click();
  // ...and Thrissur the most observers (38).
  await expect(first).toContainText('Thrissur');
});

test('district rankings and the data table are one section on state counts', async ({ page }) => {
  await page.goto('/events/bohag-bihu-bird-count-2026/results');
  const section = page.locator('#district-rankings');
  // No second table with the same figures.
  await expect(page.locator('#data-table')).toHaveCount(0);
  // Every row has all three figures; Baksa leads on checklists.
  const baksa = section.locator('tbody tr').first();
  await expect(baksa.getByRole('rowheader')).toHaveText(/^Baksa/);
  await expect(baksa).toContainText('124');
  await expect(baksa).toContainText('223');
  await expect(baksa).toContainText('24');
  // The top three aren't picked out in yellow.
  await expect(section.locator('.bg-mustard')).toHaveCount(0);
  // Search keeps each district's rank.
  await section.getByLabel('Search districts').fill('jor');
  await expect(section.locator('tbody tr')).toHaveCount(1);
  await expect(section.locator('tbody tr')).toContainText('Jorhat');
  // The event page's data button leads here.
  await page.goto('/events/bohag-bihu-bird-count-2026');
  await expect(page.getByRole('link', { name: 'Birding data' })).toHaveAttribute(
    'href',
    '/events/bohag-bihu-bird-count-2026/results#district-rankings',
  );
  // National counts keep their state table: different figures from the district rankings.
  await page.goto('/events/gbbc-2026/results');
  await expect(page.locator('#data-table')).toBeVisible();
  await expect(page.locator('#district-rankings')).toBeVisible();
});

test('each event has a downloadable JPG results card', async ({ page }) => {
  await page.goto('/events/onam-bird-count-2026/results#download');
  // Only a download button: no preview of the card on the page.
  await expect(page.locator('#download img')).toHaveCount(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Download results card/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('onam-bird-count-2026-results-card.jpg');
  const { readFileSync } = await import('node:fs');
  const bytes = readFileSync(await download.path());
  expect(bytes.subarray(0, 3).toString('hex')).toBe('ffd8ff'); // JPEG signature
});

test('species: pick an event from the dropdown, then search within it', async ({ page }) => {
  await page.goto('/species');
  const event = page.getByLabel('Event', { exact: true });
  await expect(event).toHaveValue('gbbc-2026');
  await expect(event.locator('option')).toContainText(['All events', 'Onam Bird Count 2026']);
  await event.selectOption('onam-bird-count-2026');
  await expect(page).toHaveURL(/event=onam-bird-count-2026/);
  const status = page.getByRole('status').first();
  await expect(status).toContainText('251 species recorded at OBC 2026');
  // Ranked by Onam's own reporting frequency: House Crow first, as on the event page.
  await expect(page.locator('main figcaption').first()).toContainText('House Crow');
  await page.getByRole('searchbox', { name: /search species/i }).fill('barbet');
  await expect(status).toContainText('3 species recorded at OBC 2026');
  await event.selectOption('all');
  await page.getByRole('searchbox', { name: /search species/i }).fill('');
  await expect(status).toContainText('1,381 species');
});

test('home Featured events cards show dates, not numbers', async ({ page }) => {
  await page.goto('/');
  const card = page
    .locator('section[aria-labelledby="featured-title"] article')
    .filter({ hasText: 'Onam Bird Count 2026' });
  await expect(card).toContainText('21–24 August 2026');
  await expect(card).not.toContainText('eBirders');
  await expect(card).not.toContainText('1,845');
});

test('event photos: masonry grid of coordinator-picked Macaulay Library photos, with details', async ({
  page,
}) => {
  // A fixture list, and stand-in images, so the test doesn't depend on Cornell's servers.
  const shapes: [number, number, number][] = [
    [111111, 320, 213],
    [222222, 240, 320],
    [333333, 320, 320],
    [444444, 320, 180],
  ];
  const photos = shapes.map(([id, width, height], i) => ({
    id: `ML${id}`,
    assetId: id,
    speciesName: ['Indian Peafowl', 'Asian Koel', 'Common Myna', 'House Crow'][i],
    scientificName: null,
    photographer: `Photographer ${i + 1}`,
    location: 'Pune, Maharashtra, India',
    date: '14 Feb 2026',
    width,
    height,
    license: i === 0 ? 'CC BY-SA 4.0' : null,
    licenseUrl: i === 0 ? 'https://creativecommons.org/licenses/by-sa/4.0/' : null,
    sourceUrl: `https://macaulaylibrary.org/asset/${id}`,
    embedUrl: `https://macaulaylibrary.org/asset/${id}/embed`,
    image: {
      src: `https://cdn.download.ams.birds.cornell.edu/api/v2/asset/${id}/640`,
      fullSrc: `https://cdn.download.ams.birds.cornell.edu/api/v2/asset/${id}/1200`,
      alt: `Photo ${id}`,
    },
  }));
  await page.route('**/data/event-photos.json', (route) =>
    route.fulfill({ json: { events: { 'gbbc-2026': photos } } }),
  );
  const svg = (w: number, h: number) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#6a8"/></svg>`;
  await page.route('https://cdn.download.ams.birds.cornell.edu/**', (route) => {
    const id = Number(
      route
        .request()
        .url()
        .match(/asset\/(\d+)/)![1],
    );
    const [, w, h] = shapes.find(([s]) => s === id)!;
    return route.fulfill({ contentType: 'image/svg+xml', body: svg(w, h) });
  });

  await page.goto('/events/gbbc-2026');
  const section = page.locator('#photos');
  await expect(section.getByRole('heading', { name: 'Photos from the count' })).toBeVisible();
  // Masonry: columns, each photo in its own shape (portrait taller than landscape).
  await expect(section.getByRole('list', { name: 'Event photos' })).toHaveCSS('column-count', '4');
  const tiles = section.getByRole('button', { name: /^Photo details:/ });
  await expect(tiles).toHaveCount(4);
  const [landscape, portrait] = await Promise.all([
    tiles.nth(0).boundingBox(),
    tiles.nth(1).boundingBox(),
  ]);
  expect(portrait!.height).toBeGreaterThan(landscape!.height * 1.5);
  // Every photo links to its original page.
  await expect(
    section.getByRole('link', { name: /^ML222222 on the Macaulay Library/ }),
  ).toHaveAttribute('href', 'https://macaulaylibrary.org/asset/222222');

  // Selecting a photo opens its details.
  await tiles.nth(0).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Indian Peafowl', level: 2 })).toBeVisible();
  await expect(dialog).toContainText('Photographer 1');
  await expect(dialog).toContainText('14 Feb 2026');
  await expect(dialog).toContainText(
    '“Indian Peafowl” by Photographer 1, Macaulay Library at the Cornell Lab of Ornithology (ML111111), licensed under CC BY-SA 4.0.',
  );
  await expect(dialog.locator('[data-photo-credit]')).toHaveText(
    'Photographer 1 / Macaulay Library',
  );
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(dialog).toContainText('© Photographer 2. All rights reserved by the photographer.');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('event photos: no section until coordinators pick photos', async ({ page }) => {
  await page.route('**/data/event-photos.json', (route) => route.fulfill({ json: { events: {} } }));
  await page.goto('/events/onam-bird-count-2026');
  await expect(page.locator('#species')).toBeVisible();
  await expect(page.locator('#photos')).toHaveCount(0);
});

test('event photos: every event shows its sample photos until coordinators pick their own', async ({
  page,
}) => {
  // Real list (public/data/event-photos.json); images aren't needed for this check.
  await page.route('https://cdn.download.ams.birds.cornell.edu/**', (route) => route.abort());
  const { events } = JSON.parse(readFileSync('public/data/event-photos.json', 'utf8')) as {
    events: Record<string, { sample?: boolean; photographer: string | null }[]>;
  };
  const slugs = (
    JSON.parse(readFileSync('public/data/bci/events.json', 'utf8')) as { slug: string }[]
  ).map((e) => e.slug);
  // Every event has photos, all marked as samples and credited.
  expect(Object.keys(events).sort()).toEqual([...slugs].sort());
  for (const list of Object.values(events)) {
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((p) => p.sample && p.photographer)).toBe(true);
  }
  for (const slug of ['onam-bird-count-2026', 'bihu-bird-count-2026', 'campus-bird-count-2026']) {
    await page.goto(`/events/${slug}`);
    const section = page.locator('#photos');
    await expect(section).toContainText('Sample photos from the Macaulay Library');
    await expect(section.getByRole('button', { name: /^Photo details:/ })).toHaveCount(
      events[slug]!.length,
    );
  }
});

test('event report pages lead with the event name', async ({ page }) => {
  await page.goto('/events/onam-bird-count-2026/results');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Onam Bird Count 2026');
  await expect(
    page.locator('header').filter({ has: page.getByRole('heading', { level: 1 }) }),
  ).toContainText('Event report');
  await expect(page.locator('main')).not.toContainText('Event results');
  await expect(page).toHaveTitle(/^Onam Bird Count 2026 report/);
});

test('event report: highlights up top (with locations), other figures in "More numbers"', async ({
  page,
}) => {
  await page.goto('/events/onam-bird-count-2026/results');
  const highlights = page.locator('#kpis');
  await expect(highlights.getByRole('heading', { name: 'Highlights' })).toBeVisible();
  await expect(highlights.locator('dt')).toHaveText([
    'eBirders',
    'Checklists',
    'Species',
    'Locations',
  ]);
  await expect(highlights.getByText('757', { exact: true })).toBeVisible();
  await expect(highlights).not.toContainText('Districts');
  const more = page.locator('#more-numbers');
  await expect(more.getByRole('heading', { name: 'More numbers' })).toBeVisible();
  await expect(more.locator('dt')).toHaveText(['Districts']);
  await expect(more).toContainText('14');
});

test('disclaimers: data at the bottom of data pages, under maps, and photo rights', async ({
  page,
}) => {
  await page.goto('/events/onam-bird-count-2026');
  const data = page.locator('[data-disclaimer="data"]');
  await expect(data).toContainText('eBird. 2026. eBird: An online database');
  // The data note is the page's last block.
  const last = await page.locator('main article > *').last().getAttribute('data-disclaimer');
  expect(last).toBe('data');
  await expect(page.locator('#where [data-disclaimer="map"]').first()).toContainText(
    'Boundaries are indicative',
  );
  await expect(page.locator('#species [data-disclaimer="photos"]')).toContainText(
    'All rights reserved by the photographers',
  );
  await page.goto('/nope');
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(page.locator('[data-disclaimer]')).toHaveCount(0);
});

test('event page: photos of the five most common and five most reported SoIB High-priority species', async ({
  page,
}) => {
  await page.goto('/events/onam-bird-count-2026');
  const common = page.locator('#common-species');
  await expect(common.getByRole('heading', { name: 'Top 5 most common species' })).toBeVisible();
  await expect(common.locator('li')).toHaveCount(5);
  await expect(common.locator('li').first()).toContainText('House Crow');
  const priority = page.locator('#priority-species');
  await expect(
    priority.getByRole('heading', { name: 'Top 5 species with SoIB priority' }),
  ).toBeVisible();
  await expect(priority.locator('li')).toHaveCount(5);
  await expect(priority.locator('li').first()).toContainText('Tibetan Sand-Plover');
  await expect(priority.getByRole('link', { name: /SoIB factsheet/ }).first()).toBeVisible();
  await expect(page.locator('#species')).not.toContainText('Also recorded');
});

test('event report: species highlights without the frequency table', async ({ page }) => {
  await page.goto('/events/onam-bird-count-2026/results');
  const section = page.locator('#species-highlights');
  await expect(section.locator('li').first()).toContainText('House Crow');
  await expect(section.getByRole('table')).toHaveCount(0);
  await expect(section.getByRole('searchbox')).toHaveCount(0);
});

test('event page: congratulations, every participant by name, glossary and Macaulay Library credit', async ({
  page,
}) => {
  await page.goto('/events/onam-bird-count-2026');
  await expect(page.locator('[data-congratulations]')).toContainText(
    'Congratulations to all 259 eBirders who took part.',
  );
  const people = page.locator('#participants');
  await expect(people.getByRole('heading', { name: 'Thank you, eBirders!' })).toBeVisible();
  await expect(people).toContainText('The 259 birdwatchers who counted for OBC 2026');
  // The names stay closed until asked for; "See their names" opens them and goes there.
  await expect(people.getByRole('list', { name: 'Participants' })).toHaveCount(0);
  await expect(people.getByRole('button', { name: 'Show all 256 names' })).toBeVisible();
  await page
    .locator('[data-congratulations]')
    .getByRole('link', { name: /See their names/ })
    .click();
  await expect(people).toBeInViewport();
  await expect(people.getByRole('list', { name: 'Participants' }).locator('li')).toHaveCount(256);
  await people.getByRole('searchbox', { name: 'Find a name' }).fill('aadithyan');
  await expect(people.getByRole('list', { name: 'Participants' }).locator('li')).toHaveText([
    'Aadithyan S',
  ]);
  // No anonymous accounts.
  await expect(people).not.toContainText('Anonymous');

  const glossary = page.locator('#glossary');
  await expect(glossary.getByRole('link', { name: /^Complete checklist/ })).toHaveAttribute(
    'href',
    'https://www.google.com/search?q=eBird%20complete%20checklist%20meaning',
  );
  // Basic terms any birder knows are left out.
  const terms = (await glossary.locator('dt').allTextContents()).map((t) =>
    t.replace('(opens in a new tab)', '').trim(),
  );
  expect(terms).toHaveLength(11);
  for (const basic of ['Bird count', 'eBird', 'eBirder', 'Checklist', 'Species'])
    expect(terms).not.toContain(basic);
  await expect(page.locator('#species [data-disclaimer="photos"]')).toContainText(
    'Macaulay Library at the Cornell Lab of Ornithology',
  );
  await expect(page.locator('[data-disclaimer="data"]')).toContainText(
    'Bird photographs: Macaulay Library at the Cornell Lab of Ornithology',
  );

  // Big counts open on one letter at a time.
  await page.goto('/events/gbbc-2026');
  await page
    .locator('#participants')
    .getByRole('button', { name: /^Show all .* names$/ })
    .click();
  await expect(
    page.locator('#participants').getByRole('button', { name: 'A', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#participants').getByRole('button', { name: 'All' })).toHaveCount(0);
});

test('event report: congratulations under the name, no results-stage banner', async ({ page }) => {
  await page.goto('/events/onam-bird-count-2026/results');
  const header = page.locator('header').filter({ has: page.getByRole('heading', { level: 1 }) });
  await expect(header.locator('[data-congratulations]')).toContainText(
    'Congratulations to all 259 eBirders who took part.',
  );
  await expect(page.getByText('Final results', { exact: true })).toHaveCount(0);
  await header.getByRole('link', { name: /See their names/ }).click();
  await expect(page).toHaveURL(/\/events\/onam-bird-count-2026#participants$/);
  await expect(page.locator('#participants')).toBeInViewport();
  // Arriving from that link opens the names.
  await expect(
    page.locator('#participants').getByRole('list', { name: 'Participants' }).locator('li'),
  ).toHaveCount(256);
});

test('trend charts are titled "eBirding over the years" on event and report pages', async ({
  page,
}) => {
  for (const url of [
    '/events/gbbc-2026',
    '/events/onam-bird-count-2026',
    '/events/onam-bird-count-2026/results',
  ]) {
    await page.goto(url);
    await expect(
      page.locator('#trends').getByRole('heading', { name: 'eBirding over the years' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Year-wise comparison & trends|Looking back|^Trends$/ }),
    ).toHaveCount(0);
  }
});

test('event banners: large on the home page and event pages, small on the Events page', async ({
  page,
}) => {
  // Home Featured events: the large banner of each count, uncropped (3:2).
  await page.goto('/');
  const onamCard = page
    .locator('section[aria-labelledby="featured-title"] article')
    .filter({ hasText: 'Onam Bird Count 2026' });
  const cardImg = onamCard.getByRole('img', { name: 'Onam Bird Count banner' });
  await expect(cardImg).toHaveAttribute('src', '/images/event_banners/drive-Banners/OBC_L.png');
  await expect
    .poll(() => cardImg.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth))
    .toBe(900);
  const box = (await cardImg.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(3 / 2, 1);
  // The home carousel uses the large banners too.
  await expect(
    page
      .locator('#carousel-onam-bird-count-2026')
      .locator('xpath=ancestor::article[1]')
      .locator('img'),
  ).toHaveAttribute('src', /OBC_L.png$/);

  // The Events page keeps the small ones.
  await page.goto('/events?view=grid');
  await expect(page.getByRole('img', { name: 'Onam Bird Count banner' }).first()).toHaveAttribute(
    'src',
    /OBC_S.png$/,
  );

  // Event page: the large banner; navigating to another count changes it.
  await page.goto('/events/onam-bird-count-2026');
  await expect(page.getByRole('img', { name: 'Onam Bird Count banner' })).toHaveAttribute(
    'src',
    '/images/event_banners/drive-Banners/OBC_L.png',
  );
  await page.goto('/events/magh-bihu-bird-count-2026');
  await expect(page.getByRole('img', { name: 'Bihu Bird Count banner' })).toHaveAttribute(
    'src',
    '/images/event_banners/drive-Banners/BBC_L.png',
  );

  // Campus Bird Count has its own banner.
  await page.goto('/events/campus-bird-count-2026');
  await expect(page.locator('main img[src*="event_banners"]').first()).toHaveAttribute(
    'src',
    '/images/event_banners/drive-Banners/CBC_L.png',
  );
  await expect(page.getByText('Photo coming soon')).toHaveCount(0);
});

test('plots from the analysis are interactive charts, not images', async ({ page }) => {
  await page.goto('/events/gbbc-2026');
  const cards = page.locator('[data-analysis-chart]');
  await expect(cards).toHaveCount(5);
  await expect(page.locator('#trends img[src*="overtime"]')).toHaveCount(0);

  // The species chart starts with the analysis' three species, and takes more.
  const species = cards.first();
  await expect(species.getByRole('button', { name: /^Remove / })).toHaveCount(3);
  await species.getByLabel('Add a species').fill('House Crow');
  await species.getByRole('button', { name: 'Add' }).click();
  await expect(species.getByRole('button', { name: 'Remove House Crow' })).toBeVisible();

  // Hovering shows each year's values; a legend item hides its line.
  const effort = cards.nth(1);
  const surface = effort.locator('.recharts-surface');
  const box = (await surface.boundingBox())!;
  await surface.hover({ position: { x: box.width * 0.95, y: box.height * 0.5 } });
  await expect(effort.locator('.recharts-tooltip-wrapper')).toContainText('2026');
  await expect(effort.locator('.recharts-tooltip-wrapper')).toContainText('Person-hours');
  await effort.getByRole('button', { name: 'Person-hours' }).click();
  await expect(effort.locator('.recharts-line')).toHaveCount(2);

  // Regional counts have no yearly analysis, so no charts.
  await page.goto('/events/onam-bird-count-2026');
  await expect(page.locator('#trends')).toBeVisible();
  await expect(page.locator('[data-analysis-chart]')).toHaveCount(0);
});

test('most common species by district: a map with each district’s species and photos', async ({
  page,
}) => {
  await page.goto('/events/magh-bihu-bird-count-2026/results');
  const panel = page.locator('[data-species-by-region]');
  const map = page.locator('#species-highlights svg[role="group"]');
  await expect(map.locator('path[data-region]')).toHaveCount(33);
  // Starts on the district with the most checklists; five species, each with a photo.
  await expect(panel.locator('h4')).toHaveText('Lakhimpur');
  await expect(panel.locator('li')).toHaveCount(5);
  await expect(panel.locator('li img')).toHaveCount(5);

  // Hovering shows another district; selecting one keeps it.
  await map.locator('path[aria-label^="Barpeta"]').hover({ force: true });
  await expect(panel.locator('h4')).toHaveText('Barpeta');
  await expect(panel).toContainText('Hovered district');
  await map.locator('path[aria-label^="Jorhat"]').click({ force: true });
  await page.mouse.move(0, 0);
  await expect(panel.locator('h4')).toHaveText('Jorhat');
  await expect(panel).toContainText('Little Cormorant');
  await expect(panel.locator('[data-disclaimer="photos"]')).toContainText('Macaulay Library');

  // A district without figures says so, by name.
  await map.locator('path[aria-label^="Hojai"]').click({ force: true });
  await page.mouse.move(0, 0);
  await expect(panel.locator('h4')).toHaveText('Hojai');
  await expect(panel.locator('[data-no-species]')).toHaveText(
    'No data is present for Hojai in this count: no checklists from this district are in the results.',
  );
  await expect(panel.locator('li')).toHaveCount(0);

  // National counts' broad regions aren't whole states: they stay as a list.
  await page.goto('/events/gbbc-2026/results');
  await expect(page.locator('#species-highlights')).toContainText('Most common species by region');
  await expect(page.locator('[data-species-by-region]')).toHaveCount(0);
});

test('conservation logos: IUCN and SoIB marks in the species panel and gallery, none when unknown', async ({
  page,
}) => {
  const broken: string[] = [];
  page.on('response', (r) => {
    if (r.url().includes('/conservation-logos/') && r.status() >= 400) broken.push(r.url());
  });
  await page.goto('/species?sort=iucn');
  // Gallery labels carry the matching logo.
  const first = page.locator('main ul > li figure').first();
  await expect(first).toContainText('IUCN: Critically Endangered');
  await expect(first.locator('img[src*="conservation-logos"]')).toHaveAttribute(
    'src',
    /iucn\/png\/Critically%20Endangered\.png$/,
  );
  // The panel: the IUCN and SoIB logos beside their words.
  await first.getByRole('button', { name: /^Enlarge photo:/ }).click();
  const status = page.getByRole('dialog').locator('[aria-labelledby="sp-status"]');
  const logos = status.locator('img[src*="conservation-logos"]');
  await expect(logos).toHaveCount(2);
  await expect(logos.nth(0)).toHaveAttribute('title', 'IUCN Red List: Critically Endangered');
  await expect(logos.nth(1)).toHaveAttribute('title', 'State of India’s Birds: High priority');
  for (const img of await logos.all()) {
    expect(await img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  }
  await page.keyboard.press('Escape');

  // A species SoIB didn't assess gets the words only, no logo.
  await page.goto('/species?sort=soib');
  const search = page.getByRole('searchbox', { name: /search species/i });
  await search.fill('Spotted Owlet');
  const owlet = page.locator('main ul > li figure').first();
  await expect(owlet).toContainText('SoIB: not assessed');
  await expect(owlet.locator('img[src*="conservation-logos"]')).toHaveCount(0);
  // Nor in the panel, while its IUCN category keeps its logo.
  await owlet.getByRole('button', { name: /^Enlarge photo:/ }).click();
  await expect(status.locator('img[src*="conservation-logos"]')).toHaveCount(1);
  await expect(status).toContainText('Not assessed');
  await page.keyboard.press('Escape');

  // A species missing from the reference sheet: no logos at all.
  await search.fill('Spiny Babbler');
  const babbler = page.locator('main ul > li figure').first();
  await expect(babbler).toContainText('Classification unavailable');
  await expect(babbler.locator('img[src*="conservation-logos"]')).toHaveCount(0);
  expect(broken).toEqual([]);
});
