import type { APIRequestContext } from '@playwright/test';

export type GraphQLError = { message: string; extensions?: Record<string, unknown> };
export type GraphQLResponse<T> = { data?: T; errors?: GraphQLError[] };

/** A thin Storefront API client: one POST per GraphQL operation, response status kept for assertions. */
export class StorefrontClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly options: { apiVersion: string; token?: string; headers?: Record<string, string> },
  ) {}

  get endpoint(): string {
    return `/api/${this.options.apiVersion}/graphql.json`;
  }

  async query<T>(query: string, variables: Record<string, unknown> = {}): Promise<{ status: number; body: GraphQLResponse<T> }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...this.options.headers };
    if (this.options.token) headers['X-Shopify-Storefront-Access-Token'] = this.options.token;
    const response = await this.request.post(this.endpoint, { headers, data: { query, variables } });
    return { status: response.status(), body: (await response.json()) as GraphQLResponse<T> };
  }

  /** Same as query(), but fails loudly on transport or GraphQL errors and returns the data. */
  async data<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    const { status, body } = await this.query<T>(query, variables);
    if (status !== 200 || body.errors?.length || !body.data) {
      throw new Error(`Storefront API call failed (HTTP ${status}): ${JSON.stringify(body.errors ?? body)}`);
    }
    return body.data;
  }
}
