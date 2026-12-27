/** Where the tests run and the secrets they need. Local runs read `.env`; CI reads GitHub Actions secrets. */
export const env = {
  storeUrl: process.env.STORE_URL ?? 'https://headless-cat.myshopify.com',
  apiVersion: process.env.SHOPIFY_API_VERSION ?? '2026-10',
  storefrontPassword: process.env.SHOPIFY_STOREFRONT_PASSWORD,
  storefrontToken: process.env.SHOPIFY_STOREFRONT_TOKEN,
};

/**
 * Shopify's crawler access signature (Online Store → Preferences → Crawler access). It identifies these tests as
 * the store owner's own, so bot protection doesn't answer with HTTP 429. Empty when no signature is set.
 * Send it to the store only, never to other hosts.
 */
export const signatureHeaders: Record<string, string> =
  process.env.SHOPIFY_SIGNATURE_INPUT && process.env.SHOPIFY_SIGNATURE
    ? {
        'Signature-Input': process.env.SHOPIFY_SIGNATURE_INPUT,
        Signature: process.env.SHOPIFY_SIGNATURE,
        // The quotes are part of the value.
        'Signature-Agent': '"https://shopify.com"',
      }
    : {};

/** Browser storage (the storefront_digest cookie) saved by the setup project after unlocking the store. */
export const AUTH_STATE = '.auth/storefront.json';

export function requireEnv(name: 'SHOPIFY_STOREFRONT_PASSWORD' | 'SHOPIFY_STOREFRONT_TOKEN'): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. Add it to .env for local runs, or to the repository's Actions secrets for CI.`);
  }
  return value;
}
