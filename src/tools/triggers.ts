/**
 * Trigger Tools
 *
 * MCP tools for Zendesk triggers.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all trigger-related tools
 */
export function registerTriggerTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Triggers
  // ===========================================================================
  server.tool(
    'zendesk_list_triggers',
    `List all triggers in the account.

Args:
  - page: Page number (default: 1)
  - perPage: Triggers per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of triggers.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listTriggers({ page, perPage });
        return formatResponse(result, format, 'triggers');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Active Triggers
  // ===========================================================================
  server.tool(
    'zendesk_list_active_triggers',
    `List only active triggers.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of active triggers.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listActiveTriggers();
        return formatResponse(result, format, 'triggers');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Trigger
  // ===========================================================================
  server.tool(
    'zendesk_get_trigger',
    `Get a single trigger by ID.

Args:
  - triggerId: The trigger ID
  - format: Response format

Returns:
  The trigger record with conditions and actions.`,
    {
      triggerId: z.number().int().describe('Trigger ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ triggerId, format }) => {
      try {
        const trigger = await client.getTrigger(triggerId);
        return formatResponse(trigger, format, 'trigger');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Triggers
  // ===========================================================================
  server.tool(
    'zendesk_search_triggers',
    `Search for triggers by title.

Args:
  - query: Search query for trigger title
  - format: Response format

Returns:
  List of matching triggers.`,
    {
      query: z.string().describe('Search query'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, format }) => {
      try {
        const result = await client.searchTriggers(query);
        return formatResponse(result, format, 'triggers');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
