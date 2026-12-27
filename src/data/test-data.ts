/**
 * Store set-up the tests rely on. Create these in the headless-cat admin (see README → Store set-up).
 * Products are discovered through the Storefront API instead, so adding or renaming products doesn't break tests.
 */
export const discounts = {
  /** Discounts → Create discount → Amount off order → code QA10, 10 %, no minimum, no end date. */
  tenPercentCode: 'QA10',
  tenPercent: 0.1,
  /** A code that must never exist in the store. */
  unknownCode: 'NOT-A-REAL-CODE-404',
};

/** Shopify's Bogus Gateway (Settings → Payments → for testing). The card number decides the outcome. */
export const bogusCards = {
  approved: { number: '1', name: 'Bogus Gateway', expiry: '12 / 30', cvv: '123' },
  declined: { number: '2', name: 'Bogus Gateway', expiry: '12 / 30', cvv: '123' },
};

/**
 * A fake shopper. The store sells to its Canada and United States markets only, so the address is in the US,
 * where the General profile has Standard ($8, free from $70) and Express ($15) rates.
 */
export const shopper = {
  email: 'qa.shopper@example.com',
  firstName: 'Test',
  lastName: 'Shopper',
  address1: '123 Test Street',
  city: 'New York',
  province: 'New York',
  postalCode: '10001',
  country: 'United States',
};

/** Domestic (US) shipping rates in the General shipping profile. */
export const usShipping = {
  standard: 8,
  express: 15,
  freeStandardFrom: 70,
};

/**
 * Products from Shopify's generated test data that cover specific cases.
 * Tests read their prices and variants from the Storefront API, so only the handles are fixed here.
 */
export const products = {
  /** One option (Color) with five in-stock values. */
  withVariants: 'the-complete-snowboard',
  /** No stock, not available for sale. */
  soldOut: 'the-out-of-stock-snowboard',
  /** Has a compare-at price above its price. */
  onSale: 'the-compare-at-price-snowboard',
};
