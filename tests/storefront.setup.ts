import { expect, test as setup } from '@playwright/test';
import { AUTH_STATE, requireEnv } from '../src/env';

/**
 * Development stores are always password protected. This posts Shopify's password form
 * the way a browser would (with its CSRF token) and saves the resulting storefront_digest cookie.
 * It uses an HTTP request instead of typing into the page, so the password never shows up
 * in a trace, screenshot or video of the public test report.
 */
setup('unlock the password-protected storefront', async ({ request }) => {
  const password = requireEnv('SHOPIFY_STOREFRONT_PASSWORD');

  const form = await request.get('/password');
  expect(form.ok(), `GET /password → ${form.status()}`).toBeTruthy();
  const html = await form.text();
  const tokenInput = html.match(/<input[^>]*name="authenticity_token"[^>]*>/)?.[0];
  const authenticityToken = tokenInput?.match(/value="([^"]+)"/)?.[1];
  expect(authenticityToken, 'the password form carries a CSRF token').toBeTruthy();

  const response = await request.post('/password', {
    form: { authenticity_token: authenticityToken!, password },
    maxRedirects: 0,
  });
  expect([301, 302, 303], 'a correct password redirects into the store').toContain(response.status());
  expect(response.headers()['location'] ?? '', 'the redirect leaves the password page').not.toContain('/password');

  await request.storageState({ path: AUTH_STATE });
});
