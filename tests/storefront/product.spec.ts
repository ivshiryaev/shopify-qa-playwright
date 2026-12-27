import { expect, test } from '../../src/fixtures';
import { numericId, productByHandle } from '../../src/data/catalog';
import { cents, formatUsd } from '../../src/data/money';
import { products } from '../../src/data/test-data';

test.describe('Product page', () => {
  test('TC-UI-01 shows the title and price from the catalog', { tag: '@smoke' }, async ({ api, productPage }) => {
    const product = await productByHandle(api, products.withVariants);

    await productPage.goto(product.handle);

    await expect(productPage.title).toHaveText(product.title);
    await expect(productPage.price).toContainText(formatUsd(cents(product.variants.nodes[0].price.amount)));
    await expect(productPage.addToCart).toBeEnabled();
  });

  test('TC-UI-02 choosing a variant updates the URL and the variant added to the cart', async ({ api, productPage }) => {
    const product = await productByHandle(api, products.withVariants);
    const [first, target] = product.variants.nodes;
    expect(target, 'the product has at least two variants').toBeDefined();

    await productPage.goto(product.handle);
    await expect(productPage.option(first.title)).toBeChecked();
    await productPage.chooseOption(target.title);

    await expect(productPage.option(target.title)).toBeChecked();
    await expect(productPage.page).toHaveURL(new RegExp(`[?&]variant=${numericId(target.id)}\\b`));
    await expect(productPage.selectedVariantId).toHaveValue(numericId(target.id));
  });

  test('TC-UI-03 a sold-out product cannot be added to the cart', async ({ api, productPage }) => {
    const product = await productByHandle(api, products.soldOut);
    expect(product.availableForSale, 'the Storefront API agrees it is sold out').toBe(false);

    await productPage.goto(product.handle);

    await expect(productPage.addToCart).toBeDisabled();
    await expect(productPage.addToCart).toHaveText('Sold out');
  });

  test('TC-UI-04 a discounted product shows the old price struck through and the sale price', async ({ api, productPage }) => {
    const product = await productByHandle(api, products.onSale);
    const variant = product.variants.nodes[0];
    expect(variant.compareAtPrice, 'the product has a compare-at price').not.toBeNull();

    await productPage.goto(product.handle);

    await expect(productPage.regularPrice).toHaveText(formatUsd(cents(variant.compareAtPrice!.amount)));
    await expect(productPage.salePrice).toHaveText(formatUsd(cents(variant.price.amount)));
    await expect(productPage.saleBadge).toBeVisible();
  });

  test('TC-UI-05 adding to the cart opens the cart drawer with the product', { tag: '@smoke' }, async ({ cheapest, productPage, cartDrawer }) => {
    await productPage.goto(cheapest.product.handle, cheapest.variant.id);
    await productPage.addToCart.click();

    await expect(cartDrawer.dialog).toBeVisible();
    await expect(cartDrawer.item(cheapest.product.title)).toBeVisible();
    await expect(cartDrawer.bubble).toContainText('1 item');
  });
});
