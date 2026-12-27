import { expect, test } from '../../src/fixtures';
import { addToCart } from '../../src/pages/cart';
import { cents, priceText } from '../../src/data/money';

test.describe('Cart page', () => {
  test.beforeEach(async ({ page, cheapest }) => {
    await addToCart(page, cheapest.variant.id, 1);
  });

  test('TC-UI-06 lists the line and its subtotal', { tag: '@smoke' }, async ({ cartPage, cheapest }) => {
    await cartPage.goto();

    await expect(cartPage.quantity(cheapest.product.title)).toHaveValue('1');
    await expect(cartPage.subtotal).toHaveText(priceText(cents(cheapest.variant.price.amount)));
  });

  test('TC-UI-07 the plus button adds one unit and updates the subtotal', async ({ cartPage, cheapest }) => {
    await cartPage.goto();
    await cartPage.increase(cheapest.product.title).click();

    await expect(cartPage.quantity(cheapest.product.title)).toHaveValue('2');
    await expect(cartPage.subtotal).toHaveText(priceText(2 * cents(cheapest.variant.price.amount)));
  });

  test('TC-UI-08 typing a quantity updates the subtotal', async ({ cartPage, cheapest }) => {
    await cartPage.goto();
    await cartPage.setQuantity(cheapest.product.title, 3);

    await expect(cartPage.subtotal).toHaveText(priceText(3 * cents(cheapest.variant.price.amount)));
  });

  test('TC-UI-09 removing the only line empties the cart', async ({ cartPage, cheapest }) => {
    await cartPage.goto();
    await cartPage.remove(cheapest.product.title).click();

    await expect(cartPage.emptyMessage).toBeVisible();
    await expect(cartPage.quantity(cheapest.product.title)).toHaveCount(0);
  });
});
