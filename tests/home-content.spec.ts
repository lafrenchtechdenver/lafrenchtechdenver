import { expect, test } from '@playwright/test';

/**
 * home-content.spec.ts — Home page content verification.
 *
 * Verifies the full content of the home page (/):
 * 1. Hero heading and subheading.
 * 2. "What is La French Tech Denver" section.
 * 3. Google Form "Become a Member" CTA with correct URL.
 * 4. All 4 KPI cards (13 Companies, 262 People, 5 Nationalities, 33% Women).
 * 5. All 9 Friends & Partners cards each with an image and an outbound link.
 */

const MEMBERSHIP_FORM_URL =
  'https://docs.google.com/forms/d/1tpHwjsberWYWbVuiEy9S6CP44k0gxJuaFi9ha5QBIqM/viewform';

const EXPECTED_KPIS: Array<{ value: string; label: string }> = [
  { value: '13', label: 'Companies' },
  { value: '262', label: 'People' },
  { value: '5', label: 'Nationalities' },
  { value: '33%', label: 'Women' },
];

const EXPECTED_PARTNERS: Array<{ name: string; href: string }> = [
  { name: 'Ember', href: 'https://ember.do' },
  { name: 'RMFACC', href: 'https://rmfacc.org' },
  { name: 'Alliance Française de Denver', href: 'https://www.afdenver.org' },
  { name: 'Superteam', href: 'https://superteam.ca' },
  { name: 'Modelcode.ai', href: 'https://modelcode.ai' },
  { name: 'Mad Science of Colorado', href: 'https://colorado.madscience.org' },
  { name: 'Ridiculous Engineering', href: 'https://ridiculousengineering.com' },
  { name: 'Einride', href: 'https://einride.tech' },
  { name: 'Extern', href: 'https://www.extern.com' },
];

test.describe('Home Page Content', () => {
  test('hero heading is "La French Tech Denver"', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero h1')).toHaveText('La French Tech Denver');
  });

  test('hero subheading is present', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero p')).toContainText(
      'Your tech rendez-vous with a French touch and mountain views',
    );
  });

  test('"What is La French Tech Denver" section heading is present', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'What is La French Tech Denver' }),
    ).toBeVisible();
  });

  test('"Become a Member" CTA links to the Google Form', async ({ page }) => {
    await page.goto('/');
    const cta = page.locator(`a[href="${MEMBERSHIP_FORM_URL}"]`);
    await expect(cta).toBeVisible();
    await expect(cta).toContainText('Become a Member');
  });

  test('all 4 KPI cards are present with correct values', async ({ page }) => {
    await page.goto('/');
    const kpiSection = page.locator('.kpis');
    await expect(kpiSection).toBeVisible();

    for (const kpi of EXPECTED_KPIS) {
      await expect(kpiSection).toContainText(kpi.value);
      await expect(kpiSection).toContainText(kpi.label);
    }
  });

  test('exactly 4 KPI cards are rendered', async ({ page }) => {
    await page.goto('/');
    const kpiCards = page.locator('.kpis .kpi');
    await expect(kpiCards).toHaveCount(4);
  });

  test('"Friends & Partners" section heading is present', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Friends & Partners' })).toBeVisible();
  });

  test('all 9 partner cards are rendered', async ({ page }) => {
    await page.goto('/');
    const partners = page.locator('.partner');
    await expect(partners).toHaveCount(9);
  });

  for (const partner of EXPECTED_PARTNERS) {
    test(`partner "${partner.name}" has image and correct outbound link`, async ({ page }) => {
      await page.goto('/');

      // Partner card contains a link with the partner's URL.
      const partnerLink = page.locator(`.partner a[href="${partner.href}"]`);
      await expect(partnerLink, `${partner.name} link should be present`).toBeVisible();

      // The partner card contains an <img> element.
      const partnerImg = partnerLink.locator('img');
      await expect(partnerImg, `${partner.name} image should be present`).toBeVisible();
    });
  }

  test('home page responds with 200 for both / and /index.html', async ({ page }) => {
    const resp1 = await page.goto('/');
    expect(resp1?.status()).toBeLessThan(400);

    const resp2 = await page.goto('/index.html');
    expect(resp2?.status()).toBeLessThan(400);
  });
});
