import type { Locator, Page } from '@playwright/test';

/** The /search results page and the header's predictive search. */
export class SearchPage {
  readonly main: Locator;
  readonly summary: Locator;
  readonly results: Locator;
  readonly predictiveResults: Locator;

  constructor(readonly page: Page) {
    this.main = page.locator('main');
    this.summary = this.main.locator('.template-search__header');
    this.results = this.main.locator('ul.product-grid > li');
    this.predictiveResults = page.locator('#predictive-search-results');
  }

  async goto(query: string): Promise<void> {
    await this.page.goto(`/search?q=${encodeURIComponent(query)}&type=product`);
  }

  /** The number in "13 results found for …". */
  async resultCount(): Promise<number> {
    const text = await this.summary.innerText();
    const match = text.match(/(\d+) results? found/);
    if (!match) throw new Error(`No result count in: ${text}`);
    return Number(match[1]);
  }

  /** Opens the search modal from the header and types, without submitting. */
  async typeInHeaderSearch(query: string): Promise<void> {
    await this.page.locator('header summary[aria-label="Search"]').filter({ visible: true }).first().click();
    await this.page.locator('#Search-In-Modal').fill(query);
  }
}
