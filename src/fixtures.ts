import { test as base } from '@playwright/test';
import { StorefrontClient } from './api/storefront-client';
import { cheapestPurchasable, type Purchasable } from './data/catalog';
import { env, requireEnv, signatureHeaders } from './env';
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
  // Signs the browser's requests to the store. extraHTTPHeaders would also send the signature to third-party hosts.
  context: async ({ context }, use) => {
    if (Object.keys(signatureHeaders).length > 0) {
      await context.route(
        (url) => url.origin === new URL(env.storeUrl).origin,
        (route) => route.continue({ headers: { ...route.request().headers(), ...signatureHeaders } }),
      );
    }
    await use(context);
  },
  api: async ({ request }, use) => {
    await use(new StorefrontClient(request, { apiVersion: env.apiVersion, token: requireEnv('SHOPIFY_STOREFRONT_TOKEN'), headers: signatureHeaders }));
  },
  anonymousApi: async ({ request }, use) => {
    await use(new StorefrontClient(request, { apiVersion: env.apiVersion, headers: signatureHeaders }));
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
