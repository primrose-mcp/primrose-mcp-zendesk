/**
 * Zendesk MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports stateless mode with per-request credentials for multi-tenant deployments.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials are parsed from request headers, allowing a single server
 * deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Zendesk-Subdomain: Zendesk subdomain (e.g., 'mycompany')
 * - X-Zendesk-Email: Agent email address
 * - X-Zendesk-API-Token: Zendesk API token
 *
 * Alternative (OAuth):
 * - X-Zendesk-Subdomain: Zendesk subdomain
 * - X-Zendesk-Access-Token: OAuth access token
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createZendeskClient } from './client.js';
import {
  registerAutomationTools,
  registerBrandTools,
  registerCommentTools,
  registerGroupTools,
  registerMacroTools,
  registerOrganizationTools,
  registerSatisfactionTools,
  registerSearchTools,
  registerSuspendedTicketTools,
  registerTagTools,
  registerTicketFieldTools,
  registerTicketTools,
  registerTriggerTools,
  registerUserTools,
  registerViewTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-zendesk';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 * For multi-tenant deployments, use the stateless mode instead.
 */
export class ZendeskMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with authentication headers instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  const client = createZendeskClient(credentials);

  // Register all tools
  registerTicketTools(server, client);
  registerCommentTools(server, client);
  registerTagTools(server, client);
  registerUserTools(server, client);
  registerOrganizationTools(server, client);
  registerGroupTools(server, client);
  registerViewTools(server, client);
  registerMacroTools(server, client);
  registerTriggerTools(server, client);
  registerAutomationTools(server, client);
  registerSearchTools(server, client);
  registerSatisfactionTools(server, client);
  registerTicketFieldTools(server, client);
  registerSuspendedTicketTools(server, client);
  registerBrandTools(server, client);

  // Test connection tool
  server.tool(
    'zendesk_test_connection',
    'Test the connection to the Zendesk API and return the authenticated user.',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Stateless MCP endpoint
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: [
              'X-Zendesk-Subdomain',
              'X-Zendesk-Email + X-Zendesk-API-Token (or X-Zendesk-Access-Token)',
            ],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Zendesk MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Zendesk-Subdomain': 'Your Zendesk subdomain (e.g., mycompany)',
            'X-Zendesk-Email': 'Agent email for API token auth',
            'X-Zendesk-API-Token': 'API token from Admin > Channels > API',
          },
          alternative_headers: {
            'X-Zendesk-Subdomain': 'Your Zendesk subdomain',
            'X-Zendesk-Access-Token': 'OAuth access token (instead of email/token)',
          },
        },
        tools: {
          tickets: [
            'zendesk_list_tickets',
            'zendesk_get_ticket',
            'zendesk_get_tickets_by_ids',
            'zendesk_create_ticket',
            'zendesk_update_ticket',
            'zendesk_delete_ticket',
            'zendesk_list_recent_tickets',
            'zendesk_list_user_requested_tickets',
            'zendesk_list_user_assigned_tickets',
            'zendesk_list_organization_tickets',
            'zendesk_merge_tickets',
            'zendesk_mark_ticket_as_spam',
          ],
          comments: [
            'zendesk_list_ticket_comments',
            'zendesk_add_ticket_comment',
            'zendesk_make_comment_private',
            'zendesk_list_ticket_audits',
          ],
          tags: [
            'zendesk_list_tags',
            'zendesk_autocomplete_tags',
            'zendesk_list_ticket_tags',
            'zendesk_add_ticket_tags',
            'zendesk_set_ticket_tags',
            'zendesk_remove_ticket_tags',
          ],
          users: [
            'zendesk_list_users',
            'zendesk_get_user',
            'zendesk_get_current_user',
            'zendesk_get_users_by_ids',
            'zendesk_create_user',
            'zendesk_update_user',
            'zendesk_delete_user',
            'zendesk_search_users',
            'zendesk_list_group_users',
            'zendesk_list_organization_users',
            'zendesk_suspend_user',
            'zendesk_unsuspend_user',
          ],
          organizations: [
            'zendesk_list_organizations',
            'zendesk_get_organization',
            'zendesk_create_organization',
            'zendesk_update_organization',
            'zendesk_delete_organization',
            'zendesk_search_organizations',
            'zendesk_autocomplete_organizations',
          ],
          groups: [
            'zendesk_list_groups',
            'zendesk_list_assignable_groups',
            'zendesk_get_group',
            'zendesk_create_group',
            'zendesk_update_group',
            'zendesk_delete_group',
            'zendesk_list_user_groups',
          ],
          views: [
            'zendesk_list_views',
            'zendesk_list_active_views',
            'zendesk_get_view',
            'zendesk_execute_view',
            'zendesk_get_view_tickets',
            'zendesk_get_view_count',
            'zendesk_get_view_counts',
            'zendesk_search_views',
          ],
          macros: [
            'zendesk_list_macros',
            'zendesk_list_active_macros',
            'zendesk_get_macro',
            'zendesk_apply_macro',
            'zendesk_search_macros',
          ],
          triggers: [
            'zendesk_list_triggers',
            'zendesk_list_active_triggers',
            'zendesk_get_trigger',
            'zendesk_search_triggers',
          ],
          automations: [
            'zendesk_list_automations',
            'zendesk_list_active_automations',
            'zendesk_get_automation',
            'zendesk_search_automations',
          ],
          search: ['zendesk_search', 'zendesk_search_count'],
          satisfaction: [
            'zendesk_list_satisfaction_ratings',
            'zendesk_get_satisfaction_rating',
            'zendesk_create_satisfaction_rating',
          ],
          ticket_fields: ['zendesk_list_ticket_fields', 'zendesk_get_ticket_field'],
          suspended_tickets: [
            'zendesk_list_suspended_tickets',
            'zendesk_get_suspended_ticket',
            'zendesk_recover_suspended_ticket',
            'zendesk_delete_suspended_ticket',
          ],
          brands: ['zendesk_list_brands', 'zendesk_get_brand'],
          connection: ['zendesk_test_connection'],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
