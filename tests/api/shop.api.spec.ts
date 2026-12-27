import { expect, test } from '../../src/fixtures';
import { SHOP } from '../../src/api/queries';
import { env } from '../../src/env';

test.describe('Storefront API: access and errors', () => {
  test('TC-API-01 returns the shop name and currency', { tag: '@smoke' }, async ({ api }) => {
    const { status, body } = await api.query<{ shop: { name: string; paymentSettings: { currencyCode: string } } }>(SHOP);

    expect(status).toBe(200);
    expect(body.errors).toBeUndefined();
    expect(body.data?.shop.name).toBeTruthy();
    expect(body.data?.shop.paymentSettings.currencyCode).toMatch(/^[A-Z]{3}$/);
  });

  test('TC-API-02 refuses tokenless requests while the store is password protected', async ({ anonymousApi }) => {
    const { body } = await anonymousApi.query(SHOP);

    expect(body.data).toBeUndefined();
    expect(body.errors?.[0]?.message).toBe('Online Store channel is locked.');
  });

  test('TC-API-03 rejects a query for a field that does not exist', async ({ api }) => {
    const { body } = await api.query('{ shop { doesNotExist } }');

    expect(body.data).toBeUndefined();
    expect(body.errors?.[0]?.message).toContain("Field 'doesNotExist' doesn't exist on type 'Shop'");
  });

  test('TC-API-04 rejects an invalid access token', async ({ request }) => {
    const response = await request.post(`/api/${env.apiVersion}/graphql.json`, {
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': 'invalid-token' },
      data: { query: SHOP },
    });

    expect(response.status()).toBe(401);
  });
});
