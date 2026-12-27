# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Playwright + TypeScript tests for a live Shopify Plus development store (`headless-cat`). There is no app code here: the system under test is the store itself. This is a public portfolio repo with a public test report, so everything in it, this file included, must be fit to publish.

## Commands

```sh
npm run typecheck                                     # the only static check; there is no linter
npm run test:api                                      # Storefront API only, no browser
npx playwright test --project=chromium                # theme tests in one browser
npx playwright test --project=api -g "TC-API-12"      # a single test, by its ID
npm run test:no-orders                                # everything except tests that place orders
npx playwright test --list --reporter=list            # list tests
```

- `npm test` and `npm run test:smoke` also run the `checkout` project. `npm test` includes `@orders`, which places Bogus Gateway test orders on the store.
- Without `--reporter=list`, `--list` overwrites the last HTML report in `playwright-report/`.
- Secrets come from `.env` locally and from Actions secrets in CI. The README lists the variables; there is no `.env.example`.

## Architecture

**Projects** (`playwright.config.ts`): each test folder maps to its own projects.

- `setup` unlocks the password-protected store over HTTP and saves the cookie to `.auth/storefront.json`. Every browser project depends on it, so it runs even when `-g` filters for something else.
- `api` runs `tests/api` with no browser and no dependency on `setup`.
- Five browser projects run `tests/storefront`, so one new test there adds five runs.
- `checkout` runs `tests/checkout` in Desktop Chrome only.

**Data flow of a UI test:** read expected values from the Storefront API, arrange the cart over HTTP, then assert in the browser.

1. `src/data/catalog.ts` reads products through `StorefrontClient`. The `cheapest` fixture is the cheapest in-stock variant.
2. `addToCart()` in `src/pages/cart.ts` posts to the theme's AJAX cart, which shares cookies with the page.
3. Page objects in `src/pages` expose locators, and the specs hold the assertions.

Things that are easy to get wrong:

- Import `test` and `expect` from `src/fixtures.ts`, not from `@playwright/test`. Only the setup file uses the latter.
- `StorefrontClient.data()` throws on any error. Use `query()` when a test expects one, since it returns the status and body.
- The API uses GIDs, while the theme and AJAX cart use numeric IDs. Convert with `numericId()`.
- Compare money as integer cents with `cents()`, and match displayed prices with `formatUsd()` or `priceText()`.
- Never hard-code prices, titles or variant IDs. Fixed store data (discount code, shopper, handles for special cases) belongs in `src/data/test-data.ts`.
- Keep test carts under $70, which means the cheapest variant at 1–3 units. From $70 Standard shipping is free, and from $100 an automatic discount changes totals and blocks codes.

## Conventions

- Test titles start with an ID (`TC-API-`, `TC-UI-` or `TC-CO-`). When adding or changing a test, update `docs/test-cases.md` and the counts in the README table.
- `docs/bug-reports/` is only for real, reproduced findings, in the format its README gives. Theme markup can hold hidden text, so check that something is visible before reporting it.
- Commit messages follow Conventional Commits.

## Working rules

- Never read, print or type the storefront password or the Storefront API token.
- Claude runs the API tests. The user runs the checkout tests and pastes the output. Ask before running the storefront browser projects.
- Claude must not enter card numbers (test ones included) or passwords on the store.
- Ask before changing anything in the store admin. Payment and account settings are the user's to change. Leave existing discounts, the owner's checkout app and its dev preview alone.
- Ask before creating the GitHub repo, adding secrets or enabling Pages.
- Traces hold request headers (unlock cookie, API token, crawler signature), so they are off in CI, where the report is public. Keep them off.
- Bot protection can answer with HTTP 429. `signatureHeaders` in `src/env.ts` signs requests to the store and must not go to other hosts. If 429s come back, check whether the signature has expired (90 days at most), and don't retry in a loop.
