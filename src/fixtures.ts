import { test as base } from '@playwright/test';
import { StorefrontClient } from './api/storefront-client';
import { cheapestPurchasable, type Purchasable } from './data/catalog';
import { env, requireEnv } from './env';
import { CartDrawer, CartPage } from './pages/cart';
import { CheckoutPage } from './pages/checkout-page';
import { ProductPage } from './pages/product-page';
import { SearchPage } from './pages/search-page';

type Fixtures = {
  /** Storefront API client with the public access token. */
  api: StorefrontClient;
  /** Storefront API client without a token, for negative tests. */
  anonymousApi: StorefrontClient;
  /** The cheapest in-stock variant, read from the Storefront API. See cheapestPurchasable(). */
  cheapest: Purchasable;
  productPage: ProductPage;
  cartDrawer: CartDrawer;
  cartPage: CartPage;
  searchPage: SearchPage;
  checkout: CheckoutPage;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new StorefrontClient(request, { apiVersion: env.apiVersion, token: requireEnv('SHOPIFY_STOREFRONT_TOKEN') }));
  },
  anonymousApi: async ({ request }, use) => {
    await use(new StorefrontClient(request, { apiVersion: env.apiVersion }));
  },
  cheapest: async ({ api }, use) => {
    await use(await cheapestPurchasable(api));
  },
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartDrawer: async ({ page }, use) => use(new CartDrawer(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect } from '@playwright/test';
