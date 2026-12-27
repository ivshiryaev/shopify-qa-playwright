import type { Locator, Page } from '@playwright/test';
import { escapeRegExp } from '../data/money';
import { numericId } from '../data/catalog';

/** A product page in the Dawn-based theme. */
export class ProductPage {
  readonly main: Locator;
  readonly title: Locator;
  readonly price: Locator;
  readonly regularPrice: Locator;
  readonly salePrice: Locator;
  readonly saleBadge: Locator;
  /** The main submit button. Its label is "Add to cart", or "Sold out" when the variant can't be bought. */
  readonly addToCart: Locator;
  /** The hidden input that tells the cart which variant to add. */
  readonly selectedVariantId: Locator;

  constructor(readonly page: Page) {
    this.main = page.locator('main');
    this.title = this.main.getByRole('heading', { level: 1 });
    this.price = this.main.locator('[id^="price-template"] .price');
    this.regularPrice = this.price.locator('.price__sale .price-item--regular');
    this.salePrice = this.price.locator('.price__sale .price-item--sale');
    this.saleBadge = this.price.locator('.price__badge-sale');
    this.addToCart = this.main.locator('button[name="add"]');
    this.selectedVariantId = this.main.locator('form[id^="product-form-template"] input[name="id"]');
  }

  async goto(handle: string, variantGid?: string): Promise<void> {
    await this.page.goto(`/products/${handle}${variantGid ? `?variant=${numericId(variantGid)}` : ''}`);
  }

  /** The radio for one option value, e.g. the "Dawn" color. */
  option(value: string): Locator {
    return this.main.getByRole('radio', { name: value, exact: true });
  }

  /** Picks an option value by clicking its label, the way a shopper does: the radio itself is visually hidden. */
  async chooseOption(value: string): Promise<void> {
    await this.main.locator('variant-radios label, variant-selects label').filter({ hasText: new RegExp(`^\\s*${escapeRegExp(value)}`) }).click();
  }
}
