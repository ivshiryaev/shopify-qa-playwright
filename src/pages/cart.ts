import { expect, type Locator, type Page } from '@playwright/test';
import { escapeRegExp } from '../data/money';
import { numericId } from '../data/catalog';
import { signatureHeaders } from '../env';

/**
 * Puts a variant in the browser's cart through the theme's AJAX cart API.
 * It shares cookies with the page, so it is the fast way to arrange a cart before testing the UI.
 */
export async function addToCart(page: Page, variantGid: string, quantity = 1): Promise<void> {
  const response = await page.request.post('/cart/add.js', {
    headers: signatureHeaders,
    data: { items: [{ id: Number(numericId(variantGid)), quantity }] },
  });
  expect(response.ok(), `POST /cart/add.js → ${response.status()}`).toBeTruthy();
}

/** The cart drawer that opens after "Add to cart". */
export class CartDrawer {
  readonly dialog: Locator;
  readonly bubble: Locator;

  constructor(readonly page: Page) {
    this.dialog = page.locator('cart-drawer').getByRole('dialog', { name: 'Your cart' });
    this.bubble = page.locator('#cart-icon-bubble');
  }

  item(productTitle: string): Locator {
    return this.dialog.locator('.cart-item__name', { hasText: productTitle });
  }
}

/** The /cart page. Lines are found by product title, the same way the theme labels its controls. */
export class CartPage {
  readonly items: Locator;
  readonly subtotal: Locator;
  readonly emptyMessage: Locator;
  readonly checkout: Locator;

  constructor(readonly page: Page) {
    const main = page.locator('main');
    this.items = main.locator('#main-cart-items');
    this.subtotal = main.locator('#main-cart-footer .totals__subtotal-value');
    this.emptyMessage = main.getByRole('heading', { name: 'Your cart is empty' });
    this.checkout = main.locator('#main-cart-footer').getByRole('button', { name: 'Check out' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart');
  }

  quantity(productTitle: string): Locator {
    return this.items.getByRole('spinbutton', { name: `Quantity for ${productTitle}`, exact: true });
  }

  increase(productTitle: string): Locator {
    return this.items.getByRole('button', { name: `Increase quantity for ${productTitle}`, exact: true });
  }

  remove(productTitle: string): Locator {
    return this.items.getByLabel(new RegExp(`^Remove ${escapeRegExp(productTitle)}`));
  }

  /** Types a quantity and leaves the field, which is when the theme updates the cart. */
  async setQuantity(productTitle: string, quantity: number): Promise<void> {
    const input = this.quantity(productTitle);
    await input.fill(String(quantity));
    await input.blur();
  }
}
