import { expect, test } from '../../src/fixtures';
import {
  CART_CREATE,
  CART_DISCOUNT_CODES_UPDATE,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  type Cart,
  type CartPayload,
} from '../../src/api/queries';
import { cheapestPurchasable } from '../../src/data/catalog';
import { cents } from '../../src/data/money';
import { discounts } from '../../src/data/test-data';

type Create = { cartCreate: CartPayload };
type Update = { cartLinesUpdate: CartPayload };
type Remove = { cartLinesRemove: CartPayload };
type Codes = { cartDiscountCodesUpdate: CartPayload };

const discountTotal = (cart: Cart): number =>
  cart.discountAllocations.reduce((sum, a) => sum + cents(a.discountedAmount.amount), 0) +
  cart.lines.nodes.flatMap((l) => l.discountAllocations).reduce((sum, a) => sum + cents(a.discountedAmount.amount), 0);

test.describe('Storefront API: cart', () => {
  test('TC-API-09 a new cart holds the line and prices it', { tag: '@smoke' }, async ({ api }) => {
    const { variant } = await cheapestPurchasable(api);
    const { cartCreate } = await api.data<Create>(CART_CREATE, { input: { lines: [{ merchandiseId: variant.id, quantity: 1 }] } });

    expect(cartCreate.userErrors).toEqual([]);
    expect(cartCreate.cart?.totalQuantity).toBe(1);
    expect(cents(cartCreate.cart!.cost.subtotalAmount.amount)).toBe(cents(variant.price.amount));
    expect(new URL(cartCreate.cart!.checkoutUrl).protocol).toBe('https:');
  });

  test('TC-API-10 changing the quantity recalculates the subtotal', async ({ api }) => {
    const { variant } = await cheapestPurchasable(api);
    const { cartCreate } = await api.data<Create>(CART_CREATE, { input: { lines: [{ merchandiseId: variant.id, quantity: 1 }] } });
    const line = cartCreate.cart!.lines.nodes[0];

    const { cartLinesUpdate } = await api.data<Update>(CART_LINES_UPDATE, {
      cartId: cartCreate.cart!.id,
      lines: [{ id: line.id, quantity: 3 }],
    });

    expect(cartLinesUpdate.userErrors).toEqual([]);
    expect(cartLinesUpdate.cart?.totalQuantity).toBe(3);
    expect(cents(cartLinesUpdate.cart!.cost.subtotalAmount.amount)).toBe(3 * cents(variant.price.amount));
  });

  test('TC-API-11 removing the last line empties the cart', async ({ api }) => {
    const { variant } = await cheapestPurchasable(api);
    const { cartCreate } = await api.data<Create>(CART_CREATE, { input: { lines: [{ merchandiseId: variant.id, quantity: 2 }] } });

    const { cartLinesRemove } = await api.data<Remove>(CART_LINES_REMOVE, {
      cartId: cartCreate.cart!.id,
      lineIds: [cartCreate.cart!.lines.nodes[0].id],
    });

    expect(cartLinesRemove.userErrors).toEqual([]);
    expect(cartLinesRemove.cart?.totalQuantity).toBe(0);
    expect(cartLinesRemove.cart?.lines.nodes).toEqual([]);
  });

  test('TC-API-12 the QA10 code takes 10 % off the subtotal', async ({ api }) => {
    const { variant } = await cheapestPurchasable(api);
    const { cartCreate } = await api.data<Create>(CART_CREATE, { input: { lines: [{ merchandiseId: variant.id, quantity: 2 }] } });

    const { cartDiscountCodesUpdate } = await api.data<Codes>(CART_DISCOUNT_CODES_UPDATE, {
      cartId: cartCreate.cart!.id,
      discountCodes: [discounts.tenPercentCode],
    });
    const cart = cartDiscountCodesUpdate.cart!;
    const subtotal = 2 * cents(variant.price.amount);

    expect(cartDiscountCodesUpdate.userErrors).toEqual([]);
    expect(cart.discountCodes).toEqual([{ code: discounts.tenPercentCode, applicable: true }]);
    // Shopify allocates the discount per line and rounds each to the cent, so allow 1 cent per line.
    expect(Math.abs(discountTotal(cart) - Math.round(subtotal * discounts.tenPercent))).toBeLessThanOrEqual(cart.lines.nodes.length);
  });

  test('TC-API-13 an unknown discount code is kept but marked not applicable', async ({ api }) => {
    const { variant } = await cheapestPurchasable(api);
    const { cartCreate } = await api.data<Create>(CART_CREATE, { input: { lines: [{ merchandiseId: variant.id, quantity: 1 }] } });

    const { cartDiscountCodesUpdate } = await api.data<Codes>(CART_DISCOUNT_CODES_UPDATE, {
      cartId: cartCreate.cart!.id,
      discountCodes: [discounts.unknownCode],
    });

    expect(cartDiscountCodesUpdate.cart?.discountCodes).toEqual([{ code: discounts.unknownCode, applicable: false }]);
    expect(discountTotal(cartDiscountCodesUpdate.cart!)).toBe(0);
  });

  test('TC-API-14 a variant ID that does not exist is rejected', async ({ api }) => {
    const { body } = await api.query<Create>(CART_CREATE, {
      input: { lines: [{ merchandiseId: 'gid://shopify/ProductVariant/1', quantity: 1 }] },
    });
    const payload = body.data?.cartCreate;
    const problems = [...(payload?.userErrors ?? []).map((e) => e.message), ...(body.errors ?? []).map((e) => e.message)];

    expect(problems.length, 'Shopify reports the bad variant').toBeGreaterThan(0);
    expect(payload?.cart ?? null, 'no cart with a bad line').toBeNull();
  });

  test('TC-API-15 a quantity of zero is not added to the cart', async ({ api }) => {
    const { variant } = await cheapestPurchasable(api);
    const { body } = await api.query<Create>(CART_CREATE, { input: { lines: [{ merchandiseId: variant.id, quantity: 0 }] } });
    const cart = body.data?.cartCreate.cart;

    expect(cart?.totalQuantity ?? 0).toBe(0);
  });
});
