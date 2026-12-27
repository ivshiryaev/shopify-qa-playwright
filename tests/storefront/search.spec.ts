import { expect, test } from '../../src/fixtures';

test.describe('Search', () => {
  test('TC-UI-10 the result count matches the products listed', { tag: '@smoke' }, async ({ searchPage }) => {
    await searchPage.goto('snowboard');

    const count = await searchPage.resultCount();
    expect(count).toBeGreaterThan(0);
    // The theme shows up to 24 results per page.
    await expect(searchPage.results).toHaveCount(Math.min(count, 24));
  });

  test('TC-UI-11 a search with no matches says so', async ({ searchPage }) => {
    const query = 'zzqqxx-no-such-product';

    await searchPage.goto(query);

    await expect(searchPage.main).toContainText(`No results found for “${query}”`);
    await expect(searchPage.results).toHaveCount(0);
  });

  test('TC-UI-12 typing in the header search suggests products', async ({ page, searchPage }) => {
    await page.goto('/');
    await searchPage.typeInHeaderSearch('snow');

    await expect(searchPage.predictiveResults.locator('a[href*="/products/"]').first()).toBeVisible();
  });
});
