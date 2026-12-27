import type { StorefrontClient } from '../api/storefront-client';
import { PRODUCT_BY_HANDLE, PRODUCTS, type Product, type Variant } from '../api/queries';
import { cents } from './money';

export type Purchasable = { product: Product; variant: Variant };

/** Reads the whole catalog (up to a few pages) through the Storefront API. */
export async function listProducts(api: StorefrontClient, max = 100): Promise<Product[]> {
  const products: Product[] = [];
  let after: string | null = null;
  do {
    const data: { products: { nodes: Product[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } } } =
      await api.data(PRODUCTS, { first: 50, after });
    products.push(...data.products.nodes);
    after = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null;
  } while (after && products.length < max);
  return products;
}

export async function productByHandle(api: StorefrontClient, handle: string): Promise<Product> {
  const { product } = await api.data<{ product: Product | null }>(PRODUCT_BY_HANDLE, { handle });
  if (!product) throw new Error(`No product with the handle "${handle}". See README → Store set-up.`);
  return product;
}

/**
 * The cheapest variant that can be bought on its own (in stock, priced above zero, no subscription required).
 * Tests that check cart and checkout totals use it so a few units stay below the store's automatic
 * "Spend more, save more" discount, which starts at $100 and would change the totals.
 */
export async function cheapestPurchasable(api: StorefrontClient): Promise<Purchasable> {
  const candidates = (await listProducts(api))
    .filter((product) => !product.requiresSellingPlan)
    .flatMap((product) =>
      product.variants.nodes.filter((v) => v.availableForSale && cents(v.price.amount) > 0).map((variant) => ({ product, variant })),
    );
  if (candidates.length === 0) throw new Error('No purchasable product in the store. Add one with stock and a price above zero.');
  return candidates.sort((a, b) => cents(a.variant.price.amount) - cents(b.variant.price.amount))[0];
}

/** The numeric ID the theme and the AJAX cart use, from a Storefront API GID (gid://shopify/ProductVariant/123 → 123). */
export const numericId = (gid: string): string => gid.split('/').pop()!;
