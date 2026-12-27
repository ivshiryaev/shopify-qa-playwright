import { expect, test } from '../../src/fixtures';
import { addToCart } from '../../src/pages/cart';
import { cents, escapeRegExp, formatUsd } from '../../src/data/money';
import { bogusCards, discounts, shopper } from '../../src/data/test-data';

/**
 * Two units of the cheapest variant: well below the store's $100 automatic discount and its $70 free shipping,
 * so checkout shows plain Shopify pricing and the paid Standard rate.
 */
const QUANTITY = 2;

test.describe('Checkout', () => {
  test.beforeEach(async ({ page, cheapest, checkout }) => {
    await addToCart(page, cheapest.variant.id, QUANTITY);
    await checkout.goto();
  });

  test('TC-CO-01 lists the cart line and its subtotal', { tag: '@smoke' }, async ({ page, cheapest }) => {
    const subtotal = formatUsd(QUANTITY * cents(cheapest.variant.price.amount));

    await expect(page.getByText(cheapest.product.title).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(subtotal, { exact: true }).filter({ visible: true }).first()).toBeVisible();
  });

  test('TC-CO-02 paying with an empty form shows what is missing', async ({ page, checkout }) => {
    await checkout.payNow.click();

    await expect(page.getByText(/Enter an email/).first()).toBeVisible();
    await expect(page.getByText('Enter a last name').first()).toBeVisible();
    await expect(page.getByText('Enter an address').first()).toBeVisible();
    await expect(page.getByText('Enter a city').first()).toBeVisible();
    await expect(page.getByText('Enter a ZIP / postal code').first()).toBeVisible();
    await expect(page).toHaveURL(/\/checkouts\//);
  });

  test('TC-CO-03 the QA10 code takes 10 % off the order', async ({ page, checkout, cheapest }) => {
    const discount = Math.round(QUANTITY * cents(cheapest.variant.price.amount) * discounts.tenPercent);

    await checkout.discountCode.fill(discounts.tenPercentCode);
    await checkout.applyDiscount.click();

    await expect(page.getByText(discounts.tenPercentCode, { exact: true }).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(new RegExp(`[-−]\\s?${escapeRegExp(formatUsd(discount))}`)).filter({ visible: true }).first()).toBeVisible();
  });

  test('TC-CO-04 an unknown discount code is refused', async ({ page, checkout }) => {
    await checkout.discountCode.fill(discounts.unknownCode);
    await checkout.applyDiscount.click();

    await expect(page.getByText(/valid discount code/i).filter({ visible: true }).first()).toBeVisible();
  });

  test('TC-CO-05 a US address gets the Standard and Express rates', async ({ page, checkout }) => {
    await checkout.fillContactAndAddress(shopper);

    await expect(page.getByRole('radio', { name: /Standard/ })).toBeVisible();
    await expect(page.getByRole('radio', { name: /Express/ })).toBeVisible();
  });

  test('TC-CO-06 a Bogus Gateway approval places the order', { tag: '@orders' }, async ({ page, checkout }) => {
    test.setTimeout(120_000); // Payment processing alone may take up to a minute.
    await checkout.fillContactAndAddress(shopper);
    await checkout.fillCard(bogusCards.approved);
    await checkout.payNow.click();

    await expect(page).toHaveURL(/thank[-_]you/, { timeout: 60_000 });
    await expect(page.getByRole('heading', { name: /Thank you/ })).toBeVisible();
  });

  test('TC-CO-07 a Bogus Gateway decline keeps the shopper in checkout with an error', { tag: '@orders' }, async ({ page, checkout }) => {
    test.setTimeout(120_000); // Payment processing alone may take up to a minute.
    await checkout.fillContactAndAddress(shopper);
    await checkout.fillCard(bogusCards.declined);
    await checkout.payNow.click();

    await expect(page.getByText(/couldn.t be verified|declined/i).first()).toBeVisible({ timeout: 60_000 });
    await expect(page).not.toHaveURL(/thank[-_]you/);
  });
});
