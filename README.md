# Shopify store QA with Playwright

End-to-end and API tests for a Shopify Plus development store (`headless-cat`), written with [Playwright](https://playwright.dev) and TypeScript.

The suite covers standard Shopify behaviour a real store depends on: the catalog, the cart, discount codes and checkout with Shopify's test payment gateway. It runs on every push and nightly in GitHub Actions.

## What's covered

| Area | Tests | Where | Runs in |
|---|---|---|---|
| Storefront API: access, errors, products, pagination, cart, discount codes | 15 | [`tests/api`](tests/api) | Node (no browser) |
| Theme: product page, variants, sold-out and sale states, cart drawer, cart page, search | 12 | [`tests/storefront`](tests/storefront) | Chromium, Firefox, WebKit, Pixel 7, iPhone 15 |
| Checkout: validation, discount codes, shipping rates, approved and declined payments | 7 | [`tests/checkout`](tests/checkout) | Chromium |

Test cases have IDs (`TC-API-01`, `TC-UI-01`, `TC-CO-01`, …) that match [`docs/test-cases.md`](docs/test-cases.md). The approach is in [`docs/test-plan.md`](docs/test-plan.md), and [`docs/bug-reports`](docs/bug-reports) gives the format for bug reports.

## How it's built

- **Page Object Model** in [`src/pages`](src/pages), Storefront API client in [`src/api`](src/api), shared fixtures in [`src/fixtures.ts`](src/fixtures.ts).
- **No hard-coded prices.** Titles, prices and variant IDs come from the Storefront API at run time. Only the handles of a few products that cover a specific case (sold out, on sale, with variants) are fixed.
- **Password-protected store.** Development stores always have a storefront password. A setup project unlocks the store once with an HTTP request and shares the cookie with every browser, so the password never appears in traces, screenshots or the public report.
- **Tags.** `@smoke` is the quick set. `@orders` places Bogus Gateway test orders, so it runs nightly and on demand, not on every push.

## Run it

Needs Node 22 or newer.

```sh
npm install
npx playwright install
```

Create a `.env` file in the repo root (it's git-ignored) with:

| Variable | Where to find it |
|---|---|
| `STORE_URL` | Optional, defaults to `https://headless-cat.myshopify.com` |
| `SHOPIFY_STOREFRONT_PASSWORD` | Online Store → Preferences → Password protection |
| `SHOPIFY_STOREFRONT_TOKEN` | Headless channel → your storefront → Storefront API → Public access token |
| `SHOPIFY_SIGNATURE_INPUT`, `SHOPIFY_SIGNATURE` | Optional, for when bot protection answers with HTTP 429: Online Store → Preferences → Crawler access → Create signature, for the domain in `STORE_URL`. Wrap each value in single quotes. A signature lasts 90 days at most. |

```sh
npm test               # everything, including @orders
npm run test:no-orders # everything except tests that place orders
npm run test:smoke     # quick check
npm run test:api       # Storefront API only
npm run report         # open the last HTML report
```

## Store set-up

The tests expect this in the store admin:

1. **Settings → Payments:** activate *(for testing) Bogus Gateway*.
2. **Discounts:** an *Amount off order* code `QA10`, 10 %, no minimum.
3. **Products:** at least one product with stock and a price above zero.
4. **Shipping:** checkout tests ship to a US address (the store sells to its US and Canada markets), so the General profile needs its domestic Standard and Express rates.

## CI

[`.github/workflows/e2e.yml`](.github/workflows/e2e.yml) type-checks and runs the suite on every push and pull request (without `@orders`), and the full suite nightly and from the Actions tab. It needs the password, token and signature variables above as repository secrets. The latest report from `main` is published to GitHub Pages.

## License

[MIT](LICENSE) © Ivan Shyriaiev
