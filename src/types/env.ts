/**
 * Environment Bindings
 *
 * Type definitions for Cloudflare Worker environment variables and bindings.
 *
 * MULTI-TENANT ARCHITECTURE:
 * This server supports multiple tenants. Tenant-specific credentials (subdomain,
 * email, API token) are passed via request headers, NOT stored in wrangler
 * secrets. This allows a single server instance to serve multiple customers.
 *
 * Required Headers:
 * - X-Zendesk-Subdomain: Zendesk subdomain
 * - X-Zendesk-Email: Agent email address
 * - X-Zendesk-API-Token: API token
 */

// =============================================================================
// Tenant Credentials (parsed from request headers)
// =============================================================================

export interface TenantCredentials {
  /** Zendesk subdomain (from X-Zendesk-Subdomain header) */
  subdomain?: string;

  /** Agent email for authentication (from X-Zendesk-Email header) */
  email?: string;

  /** API token (from X-Zendesk-API-Token header) */
  apiToken?: string;

  /** OAuth Access Token (from X-Zendesk-Access-Token header) */
  accessToken?: string;
}

/**
 * Parse tenant credentials from request headers
 */
export function parseTenantCredentials(request: Request): TenantCredentials {
  const headers = request.headers;

  return {
    subdomain: headers.get('X-Zendesk-Subdomain') || undefined,
    email: headers.get('X-Zendesk-Email') || undefined,
    apiToken: headers.get('X-Zendesk-API-Token') || undefined,
    accessToken: headers.get('X-Zendesk-Access-Token') || undefined,
  };
}

/**
 * Validate that required credentials are present
 */
export function validateCredentials(credentials: TenantCredentials): void {
  if (!credentials.subdomain) {
    throw new Error('Missing X-Zendesk-Subdomain header.');
  }

  if (credentials.accessToken) {
    return;
  }

  if (!credentials.email || !credentials.apiToken) {
    throw new Error(
      'Missing credentials. Provide either X-Zendesk-Access-Token or both X-Zendesk-Email and X-Zendesk-API-Token headers.'
    );
  }
}

// =============================================================================
// Environment Configuration (from wrangler.jsonc vars and bindings)
// =============================================================================

export interface Env {
  /** Maximum character limit for responses */
  CHARACTER_LIMIT: string;

  /** Default page size for list operations */
  DEFAULT_PAGE_SIZE: string;

  /** Maximum page size allowed */
  MAX_PAGE_SIZE: string;

  /** KV namespace for caching (optional) */
  CACHE_KV?: KVNamespace;

  /** Durable Object namespace for MCP sessions (optional) */
  MCP_SESSIONS?: DurableObjectNamespace;

  /** Cloudflare AI binding (optional) */
  AI?: Ai;
}

// ===========================================================================
// Helper Functions
// ===========================================================================

/**
 * Get a numeric environment value with a default
 */
export function getEnvNumber(env: Env, key: keyof Env, defaultValue: number): number {
  const value = env[key];
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * Get the character limit from environment
 */
export function getCharacterLimit(env: Env): number {
  return getEnvNumber(env, 'CHARACTER_LIMIT', 50000);
}

/**
 * Get the default page size from environment
 */
export function getDefaultPageSize(env: Env): number {
  return getEnvNumber(env, 'DEFAULT_PAGE_SIZE', 20);
}

/**
 * Get the maximum page size from environment
 */
export function getMaxPageSize(env: Env): number {
  return getEnvNumber(env, 'MAX_PAGE_SIZE', 100);
}
