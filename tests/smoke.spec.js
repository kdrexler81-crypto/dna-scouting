import { test, expect } from '@playwright/test';

const isBenignExternalResourceError = (msg) => {
  const text = msg.text();
  const url = msg.location()?.url || '';

  // CollegeLogo intentionally probes Google's favicon service (which redirects to gstatic faviconV2)
  // for guessed .edu domains and falls back via img onError to an initials crest on 404.
  if (/(google\.com\/s2\/favicons|gstatic\.com\/faviconV2)/i.test(url) && /404/.test(text)) {
    return true;
  }

  // Vercel Analytics script path does not exist on local Vite preview server
  if (url.includes('/_vercel/insights') || /_vercel\/insights/i.test(text)) {
    return true;
  }

  return false;
};

test.describe('DNA Flag Ratings — Production Build QC Gate', () => {
  test('zero runtime or bundling errors and no raw JSX rendered as text', async ({ page }) => {
    const pageErrors = [];
    const consoleErrors = [];

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !isBenignExternalResourceError(msg)) {
        const loc = msg.location()?.url ? ` (${msg.location().url})` : '';
        consoleErrors.push(`${msg.text()}${loc}`);
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(/DNA Flag/i).first()).toBeVisible();
    await expect(page.getByText(/National Leaderboard/i).first()).toBeVisible();

    // Wait for Firestore client hydration / React effects to settle
    await expect(page.getByText('#1', { exact: true }).first()).toBeVisible({ timeout: 15000 });

    const bodyText = await page.evaluate(() => document.body.innerText || '');
    expect(bodyText).not.toMatch(/className=|onClick=\{|<div\b|<\/div>|export default/);

    expect(pageErrors, `Uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
  });

  test('Firestore leaderboard hydrates with active athletes (> 0 rows)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /National Leaderboard/i })).toBeVisible();

    // Wait up to 15s for Firestore client-side hydration
    await expect(page.getByText('#1', { exact: true }).first()).toBeVisible({ timeout: 15000 });

    const pageText = await page.evaluate(() => document.body.innerText || '');
    expect(pageText).not.toContain('0 Active Athletes');
    expect(pageText).not.toContain('0 high school prospects');
    expect(pageText).not.toContain('No matching prospects found.');

    const rankCount = await page.locator('text=/^#\\d+$/').count();
    expect(rankCount).toBeGreaterThan(0);
  });

  test('public profile displays basic metrics & avatar while gating verified/advanced metrics', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const firstRankRow = page.getByText('#1', { exact: true }).first();
    await expect(firstRankRow).toBeVisible({ timeout: 15000 });
    await firstRankRow.click();

    await expect(page).toHaveURL(/\/player\//);

    // Basic metrics, name, and profile picture must render without login
    const athleteHeading = page.locator('h1').first();
    await expect(athleteHeading).toBeVisible({ timeout: 10000 });
    const athleteName = (await athleteHeading.textContent())?.trim() || '';
    expect(athleteName.length).toBeGreaterThan(1);

    const avatarImg = page.locator(`img[alt="${athleteName}"]`).first();
    await expect(avatarImg).toBeVisible();
    await expect(page.getByText(/Verified DNA Prospect/i)).toBeVisible();
    await expect(page.getByText(/DNA Score|MS Grade/i).first()).toBeVisible();

    // Verified data and advanced metrics must remain gated / blurred
    await expect(page.getByText(/Verified Metrics & Contact Locked/i)).toBeVisible();
    const gatedWrapper = page.locator('.pointer-events-none.opacity-50').first();
    await expect(gatedWrapper).toBeVisible();
    const filterValue = await gatedWrapper.evaluate((el) => getComputedStyle(el).filter || el.style.filter || '');
    expect(filterValue).toMatch(/blur/i);
  });

  test('Live News Wire renders valid category badges and MM/DD/YYYY date formatting', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Live News Wire/i })).toBeVisible();

    // Wait for Live News Wire to finish loading Firestore + web news items
    await expect(page.getByText(/Loading latest updates/i)).toBeHidden({ timeout: 15000 });

    // Confirm expected category badges (GLOBAL, COLLEGE, INDUSTRY) are rendered
    const validBadgeCount = await page.locator('span', { hasText: /^(GLOBAL|COLLEGE|INDUSTRY)$/ }).count();
    expect(validBadgeCount).toBeGreaterThan(0);

    // Confirm MM/DD/YYYY (or M/D/YYYY locale) date formatting is present in the News Wire section
    const newsSectionText = await page
      .locator('div', { has: page.getByRole('heading', { name: /Live News Wire/i }) })
      .first()
      .innerText();
    expect(newsSectionText).toMatch(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/);
  });

  test('no duplicate navigation tabs or duplicate SocialBioToolkit checklists in DOM', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('header')).toBeVisible();

    // Verify desktop navigation buttons contain no duplicate labels (e.g. duplicate Compare tabs)
    const navLabels = await page.locator('header nav button').allInnerTexts();
    const normalized = navLabels.map((t) => t.trim().toLowerCase()).filter(Boolean);
    expect(new Set(normalized).size, `Duplicate header nav tabs found: ${normalized.join(', ')}`).toBe(
      normalized.length
    );

    // Confirm no duplicate Compare tabs or duplicate SocialBioToolkit checklists rendered
    expect(await page.getByRole('button', { name: /^compare$/i }).count()).toBeLessThanOrEqual(1);
    expect(await page.getByText(/10-Second Readiness Checklist/i).count()).toBeLessThanOrEqual(1);
    expect(await page.getByText(/Recruiting Bio & Social Readiness/i).count()).toBeLessThanOrEqual(1);
  });

  test('mobile viewport (390x844) has zero horizontal overflow on home, college directory, and public profile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    for (const route of ['/', '/colleges']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(600);

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        scrollWidth,
        `Horizontal overflow on ${route}: scrollWidth=${scrollWidth}, clientWidth=${clientWidth}`
      ).toBeLessThanOrEqual(clientWidth);
    }

    // Also verify mobile overflow on a hydrated public athlete profile
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const firstRankRow = page.getByText('#1', { exact: true }).first();
    await expect(firstRankRow).toBeVisible({ timeout: 15000 });
    await firstRankRow.click();
    await expect(page).toHaveURL(/\/player\//);
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 });

    const profileMetrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(
      profileMetrics.scrollWidth,
      `Horizontal overflow on public profile: scrollWidth=${profileMetrics.scrollWidth}, clientWidth=${profileMetrics.clientWidth}`
    ).toBeLessThanOrEqual(profileMetrics.clientWidth);
  });
});
