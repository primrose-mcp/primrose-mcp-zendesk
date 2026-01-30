/**
 * Automation Tools
 *
 * MCP tools for Zendesk automations.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all automation-related tools
 */
export function registerAutomationTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Automations
  // ===========================================================================
  server.tool(
    'zendesk_list_automations',
    `List all automations in the account.

Args:
  - page: Page number (default: 1)
  - perPage: Automations per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of automations.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listAutomations({ page, perPage });
        return formatResponse(result, format, 'automations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Active Automations
  // ===========================================================================
  server.tool(
    'zendesk_list_active_automations',
    `List only active automations.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of active automations.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listActiveAutomations();
        return formatResponse(result, format, 'automations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Automation
  // ===========================================================================
  server.tool(
    'zendesk_get_automation',
    `Get a single automation by ID.

Args:
  - automationId: The automation ID
  - format: Response format

Returns:
  The automation record with conditions and actions.`,
    {
      automationId: z.number().int().describe('Automation ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ automationId, format }) => {
      try {
        const automation = await client.getAutomation(automationId);
        return formatResponse(automation, format, 'automation');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Automations
  // ===========================================================================
  server.tool(
    'zendesk_search_automations',
    `Search for automations by title.

Args:
  - query: Search query for automation title
  - format: Response format

Returns:
  List of matching automations.`,
    {
      query: z.string().describe('Search query'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, format }) => {
      try {
        const result = await client.searchAutomations(query);
        return formatResponse(result, format, 'automations');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
