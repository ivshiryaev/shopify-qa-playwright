/** GraphQL operations used by the API tests and by the test-data helpers. */

export const SHOP = /* GraphQL */ `
  query Shop {
    shop {
      name
      primaryDomain { url }
      paymentSettings { currencyCode }
    }
  }
`;

const PRODUCT_FIELDS = /* GraphQL */ `
  fragment ProductFields on Product {
    id
    handle
    title
    availableForSale
    requiresSellingPlan
    priceRange { minVariantPrice { amount currencyCode } }
    variants(first: 20) {
      nodes { id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } }
    }
  }
`;

export const PRODUCTS = /* GraphQL */ `
  ${PRODUCT_FIELDS}
  query Products($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: TITLE) {
      nodes { ...ProductFields }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export const PRODUCT_BY_HANDLE = /* GraphQL */ `
  ${PRODUCT_FIELDS}
  query ProductByHandle($handle: String!) {
    product(handle: $handle) { ...ProductFields }
  }
`;

const CART_FIELDS = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    discountCodes { code applicable }
    discountAllocations { discountedAmount { amount } }
    lines(first: 20) {
      nodes {
        id
        quantity
        merchandise { ... on ProductVariant { id title price { amount } } }
        discountAllocations { discountedAmount { amount } }
      }
    }
  }
`;

const USER_ERRORS = /* GraphQL */ `userErrors { code field message }`;

export const CART_CREATE = /* GraphQL */ `
  ${CART_FIELDS}
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) { cart { ...CartFields } ${USER_ERRORS} }
  }
`;

export const CART_LINES_UPDATE = /* GraphQL */ `
  ${CART_FIELDS}
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ...CartFields } ${USER_ERRORS} }
  }
`;

export const CART_LINES_REMOVE = /* GraphQL */ `
  ${CART_FIELDS}
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ...CartFields } ${USER_ERRORS} }
  }
`;

export const CART_DISCOUNT_CODES_UPDATE = /* GraphQL */ `
  ${CART_FIELDS}
  mutation CartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]!) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) { cart { ...CartFields } ${USER_ERRORS} }
  }
`;

export type Money = { amount: string; currencyCode?: string };
export type Variant = { id: string; title: string; availableForSale: boolean; price: Money; compareAtPrice: Money | null };
export type Product = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  requiresSellingPlan: boolean;
  priceRange: { minVariantPrice: Money };
  variants: { nodes: Variant[] };
};
export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  discountCodes: { code: string; applicable: boolean }[];
  discountAllocations: { discountedAmount: Money }[];
  lines: {
    nodes: {
      id: string;
      quantity: number;
      merchandise: { id: string; title: string; price: Money };
      discountAllocations: { discountedAmount: Money }[];
    }[];
  };
};
export type UserError = { code: string | null; field: string[] | null; message: string };
export type CartPayload = { cart: Cart | null; userErrors: UserError[] };
