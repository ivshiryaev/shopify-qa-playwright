import { expect, test } from '../../src/fixtures';
import { PRODUCT_BY_HANDLE, PRODUCTS, type Product } from '../../src/api/queries';
import { listProducts } from '../../src/data/catalog';

test.describe('Storefront API: products', () => {
  test('TC-API-05 every product has a handle, a title and a valid price', { tag: '@smoke' }, async ({ api }) => {
    const products = await listProducts(api);

    expect(products.length, 'the catalog is not empty').toBeGreaterThan(0);
    for (const product of products) {
      expect.soft(product.handle, `${product.title}: handle`).toMatch(/^[a-z0-9-]+$/);
      expect.soft(product.title.trim(), `${product.handle}: title`).not.toBe('');
      expect.soft(Number(product.priceRange.minVariantPrice.amount), `${product.handle}: price`).toBeGreaterThanOrEqual(0);
      expect.soft(product.variants.nodes.length, `${product.handle}: has variants`).toBeGreaterThan(0);
    }
  });

  test('TC-API-06 a product looked up by handle matches the catalog entry', async ({ api }) => {
    const [first] = await listProducts(api, 1);
    const data = await api.data<{ product: Product | null }>(PRODUCT_BY_HANDLE, { handle: first.handle });

    expect(data.product).toEqual(first);
  });

  test('TC-API-07 an unknown handle returns null, not an error', async ({ api }) => {
    const data = await api.data<{ product: Product | null }>(PRODUCT_BY_HANDLE, { handle: 'this-product-does-not-exist-404' });

    expect(data.product).toBeNull();
  });

  test('TC-API-08 cursor pagination never repeats a product', async ({ api }) => {
    type Page = { products: { nodes: Product[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } } };
    const first = await api.data<Page>(PRODUCTS, { first: 2 });
    test.skip(!first.products.pageInfo.hasNextPage, 'the store has 2 products or fewer');

    const second = await api.data<Page>(PRODUCTS, { first: 2, after: first.products.pageInfo.endCursor });
    const firstIds = first.products.nodes.map((p) => p.id);

    expect(second.products.nodes.length).toBeGreaterThan(0);
    for (const product of second.products.nodes) expect(firstIds).not.toContain(product.id);
  });
});
