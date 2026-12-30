import { expect, test } from '@playwright/test';

/**
 * content.spec.ts — Content-collection-driven UI verification.
 *
 * Milestone 3 moved board members, partners, and KPIs out of inline HTML and
 * into Astro Content Collections. This spec is the safety net for that
 * migration: if a board `.md` is accidentally deleted, if `featuredOn` is
 * mis-set on a partner, or if a kpi entry's `value` drifts away from the
 * canonical "13 / 262 / 5 / 33%", these assertions catch it before deploy.
 *
 * Selectors use `data-testid` rather than CSS classes because the CSS classes
 * (`.partner`, `.kpi`, `.board .person`) are styling contracts, not test
 * contracts — a future restyle could legitimately replace them while leaving
 * the structural assertion intact.
 */

const EXPECTED_HOME_PARTNERS = [
  'Superteam',
  'Modelcode.ai',
  'Mad Science of Colorado',
  'Ridiculous Engineering',
  'Einride',
  'Extern',
  'Ember',
  'RMFACC',
  'Alliance Française de Denver',
];

const EXPECTED_BOARD_MEMBERS = [
  'Ben Bouteille',
  'Baptiste Le Poittevin',
  'Patrizia Marziali',
  'Sandrine Vohra',
  'Clémence Viot',
  'Emilie Wigneron',
  'Jesus Vergara Cortes',
];

const EXPECTED_KPI_VALUES = ['13', '262', '5', '33%'];

const EXPECTED_SPONSOR_PARTNERS = [
  'Ember',
  'Alliance Française de Denver',
  'RMFACC',
  'Finmark',
  'Techstars',
];

// The others are featured on both pages; these appear on the sponsors page only.
const SPONSOR_ONLY_PARTNERS = ['Finmark', 'Techstars'];

test.describe('Content collections render correctly', () => {
  test('home page shows the four KPI cards', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('[data-testid="kpi-card"]');
    await expect(cards).toHaveCount(EXPECTED_KPI_VALUES.length);

    for (const value of EXPECTED_KPI_VALUES) {
      await expect(page.locator('[data-testid="kpi-card"]', { hasText: value })).toHaveCount(1);
    }
  });

  test('home page shows the nine home-featured partners', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('[data-testid="partner-card"]');
    await expect(cards).toHaveCount(EXPECTED_HOME_PARTNERS.length);

    for (const name of EXPECTED_HOME_PARTNERS) {
      await expect(page.locator('[data-testid="partner-card"]', { hasText: name })).toHaveCount(1);
    }
  });

  test('home page groups partners in order: startup, institutional, friends', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.partner-group h3')).toHaveText([
      'Startup Partners',
      'Institutional Partners',
      'Friends',
    ]);
    await expect(page.locator('[data-testid="partner-group-startup"] h4')).toHaveText(['Ember']);
    await expect(page.locator('[data-testid="partner-group-institutional"] h4')).toHaveText([
      'Alliance Française de Denver',
      'RMFACC',
    ]);
    await expect(page.locator('[data-testid="partner-group-friend"] h4')).toHaveCount(6);
  });

  test('home page does NOT include sponsor-only partners', async ({ page }) => {
    // Sanity-check the `featuredOn` filter: these partners are tagged
    // `['sponsors']` only — they must not bleed onto the home page.
    await page.goto('/');
    for (const name of SPONSOR_ONLY_PARTNERS) {
      await expect(page.locator('[data-testid="partner-card"]', { hasText: name })).toHaveCount(0);
    }
  });

  test('about page shows all seven board members in defined order', async ({ page }) => {
    await page.goto('/about.html');
    const cards = page.locator('[data-testid="board-card"]');
    await expect(cards).toHaveCount(EXPECTED_BOARD_MEMBERS.length);

    for (let i = 0; i < EXPECTED_BOARD_MEMBERS.length; i += 1) {
      await expect(cards.nth(i)).toContainText(EXPECTED_BOARD_MEMBERS[i]);
    }
  });

  test('about page board photos render with alt text', async ({ page }) => {
    await page.goto('/about.html');
    const images = page.locator('[data-testid="board-card"] img');
    await expect(images).toHaveCount(EXPECTED_BOARD_MEMBERS.length);

    for (let i = 0; i < EXPECTED_BOARD_MEMBERS.length; i += 1) {
      await expect(images.nth(i)).toHaveAttribute('alt', EXPECTED_BOARD_MEMBERS[i]);
    }
  });

  // Milestone 4 promotes /companies-sponsors.html from a placeholder to a
  // real, content-driven page; the sponsor PartnerCards now render.
  test('companies-sponsors page shows the sponsor partners in order, Ember first', async ({
    page,
  }) => {
    await page.goto('/companies-sponsors.html');
    const cards = page.locator('[data-testid="partner-card"]');
    await expect(cards).toHaveCount(EXPECTED_SPONSOR_PARTNERS.length);

    for (let i = 0; i < EXPECTED_SPONSOR_PARTNERS.length; i += 1) {
      await expect(cards.nth(i).locator('h4')).toHaveText(EXPECTED_SPONSOR_PARTNERS[i]);
    }
    await expect(page.locator('.partner-group h3')).toHaveText([
      'Startup Partners',
      'Institutional Partners',
      'Friends',
    ]);
    await expect(cards.first()).toContainText('help founders avoid preventable mistakes');
  });
});
