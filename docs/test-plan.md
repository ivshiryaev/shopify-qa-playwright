# Test plan

## Scope

The store is `headless-cat`, a Shopify Plus development store with Shopify's generated test catalog (snowboards, ski wax, a gift card) and a Dawn-based theme. The suite covers standard Shopify behaviour that every store relies on:

| In scope | Out of scope |
|---|---|
| Storefront API: access control, error handling, products, pagination, cart, discount codes | Admin API and admin UI |
| Theme: product page, variants, sold-out and sale states, cart drawer, cart page, search | Visual design, copy, SEO |
| Checkout: summary, validation, discount codes, shipping rates, approved and declined payments | Real payment providers, taxes, multi-currency |
| | Custom apps installed on the store, such as the checkout extensions and the tiered discount |

## Approach

- **API first.** Business rules (prices, cart maths, discount codes) are checked through the Storefront API, where tests are fast and stable. UI tests then check that the theme and checkout show the same results.
- **Arrange through the API, assert through the UI.** UI tests put items in the cart with the AJAX cart API instead of clicking through product pages, so a cart test only fails when the cart is broken.
- **No hard-coded catalog data.** Prices, titles and variant IDs come from the Storefront API at run time. Only the handles of a few products that cover a specific case are fixed ([`src/data/test-data.ts`](../src/data/test-data.ts)).
- **Stable locators.** Roles and accessible names first (`getByRole`, `getByLabel`), then the theme's own IDs and classes where the theme has no accessible name.
- **Independent tests.** Each test has its own browser context, so its own cart. Tests can run in any order and in parallel.

## Environments and browsers

| Project | Runs | Browsers |
|---|---|---|
| `setup` | Unlocks the password-protected storefront once | none (HTTP) |
| `api` | `tests/api` | none (HTTP) |
| `chromium`, `firefox`, `webkit`, `mobile-chrome`, `mobile-safari` | `tests/storefront` | Desktop Chrome, Firefox, Safari, Pixel 7, iPhone 15 |
| `checkout` | `tests/checkout` | Desktop Chrome |

Checkout runs in one browser: it is Shopify's own page, the same in every engine, and the paid tests create orders.

## Test data and store constraints

- Payments use Shopify's **Bogus Gateway**: card number `1` is approved and `2` is declined.
- The store sells to its **United States and Canada** markets only, so the checkout shopper has a US address. US rates: Standard $8 (free from $70) and Express $15.
- The store has an automatic **tiered discount from $100** that cannot be combined with codes. Cart and checkout tests use the cheapest in-stock variant, in quantities that stay below $70, so totals show plain Shopify pricing.
- Discount code `QA10` (10 % off the order) is created for these tests.

## Schedule

| Trigger | Runs |
|---|---|
| Push to `main`, pull request | Everything except `@orders` |
| Nightly (03:00 UTC), manual run | Everything, including `@orders` (places Bogus Gateway test orders) |

The HTML report of the latest `main` run is published to GitHub Pages. Failed tests keep a screenshot and a video. Traces are recorded only in local runs, because they hold request headers, which would put the unlock cookie, access token and crawler signature in the public report.

## Entry and exit

A run is green when every test passes, with up to 2 retries on CI for network flakiness. A test that only passes on retry is marked flaky in the report and investigated. Failures that come from the store rather than the tests are written up in [`bug-reports/`](bug-reports).
