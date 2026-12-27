import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';

type CardField = 'number' | 'expiry' | 'verification_value' | 'name';

/** Shopify's one-page checkout. Card fields live in Shopify-hosted iframes. */
export class CheckoutPage {
  readonly email: Locator;
  readonly country: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly address1: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly postalCode: Locator;
  readonly discountCode: Locator;
  readonly applyDiscount: Locator;
  readonly payNow: Locator;

  constructor(readonly page: Page) {
    // Checkout adds hidden decoy inputs with the same labels as the real fields, to catch bots that autofill.
    const field = (label: string | RegExp, options?: { exact?: boolean }): Locator =>
      page.getByLabel(label, options).and(page.locator(':not([data-autofill-honeypot])'));

    this.email = page.getByRole('textbox', { name: /^Email/ });
    this.country = field('Country/Region');
    this.firstName = field(/^First name/);
    this.lastName = field('Last name', { exact: true });
    this.address1 = field('Address', { exact: true });
    this.city = field('City', { exact: true });
    this.state = field('State', { exact: true });
    this.postalCode = field('ZIP code', { exact: true });
    // The order summary renders twice (desktop sidebar, collapsed mobile summary): use the visible one.
    this.discountCode = page.getByRole('textbox', { name: 'Discount code or gift card' }).filter({ visible: true }).first();
    this.applyDiscount = page.getByRole('button', { name: 'Apply' }).filter({ visible: true }).first();
    this.payNow = page.getByRole('button', { name: 'Pay now' });
  }

  /** Opens checkout for the browser's current cart. */
  async goto(): Promise<void> {
    await this.page.goto('/checkout');
    await this.payNow.waitFor();
  }

  async fillContactAndAddress(shopper: {
    email: string;
    firstName: string;
    lastName: string;
    address1: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  }): Promise<void> {
    await this.email.fill(shopper.email);
    await this.country.selectOption({ label: shopper.country });
    await this.firstName.fill(shopper.firstName);
    await this.lastName.fill(shopper.lastName);
    await this.address1.fill(shopper.address1);
    // The address field suggests matches in a popup that can cover the next fields.
    await this.address1.press('Escape');
    await this.city.fill(shopper.city);
    await this.state.selectOption({ label: shopper.province });
    await this.postalCode.fill(shopper.postalCode);
  }

  private cardFrame(field: CardField): FrameLocator {
    return this.page.frameLocator(`iframe[name^="card-fields-${field}"]`);
  }

  async fillCard(card: { number: string; name: string; expiry: string; cvv: string }): Promise<void> {
    await this.cardFrame('number').locator('input[name="number"]').fill(card.number);
    // The expiry field reformats itself after every key and drops digits typed too fast: type slowly, then check.
    const expiry = this.cardFrame('expiry').locator('input[name="expiry"]');
    const digits = card.expiry.replace(/\D/g, '');
    await expect(async () => {
      await expiry.clear();
      await expiry.pressSequentially(digits, { delay: 100 });
      expect((await expiry.inputValue()).replace(/\D/g, ''), 'expiry date typed in full').toBe(digits);
    }).toPass({ timeout: 15_000 });
    await this.cardFrame('verification_value').locator('input[name="verification_value"]').fill(card.cvv);
    // Name on card is prefilled from the address on some stores: replace it.
    await this.cardFrame('name').locator('input[name="name"]').fill(card.name);
  }
}
