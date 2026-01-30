/**
 * Macro Tools
 *
 * MCP tools for Zendesk macros.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all macro-related tools
 */
export function registerMacroTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Macros
  // ===========================================================================
  server.tool(
    'zendesk_list_macros',
    `List all macros available to the current user.

Args:
  - page: Page number (default: 1)
  - perPage: Macros per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of macros.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listMacros({ page, perPage });
        return formatResponse(result, format, 'macros');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Active Macros
  // ===========================================================================
  server.tool(
    'zendesk_list_active_macros',
    `List only active macros.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of active macros.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listActiveMacros();
        return formatResponse(result, format, 'macros');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Macro
  // ===========================================================================
  server.tool(
    'zendesk_get_macro',
    `Get a single macro by ID.

Args:
  - macroId: The macro ID
  - format: Response format

Returns:
  The macro record with all actions.`,
    {
      macroId: z.number().int().describe('Macro ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ macroId, format }) => {
      try {
        const macro = await client.getMacro(macroId);
        return formatResponse(macro, format, 'macro');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Apply Macro
  // ===========================================================================
  server.tool(
    'zendesk_apply_macro',
    `Apply a macro to a ticket.

Args:
  - ticketId: The ticket ID
  - macroId: The macro ID

Returns:
  The changes the macro would make to the ticket.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      macroId: z.number().int().describe('Macro ID'),
    },
    async ({ ticketId, macroId }) => {
      try {
        const result = await client.applyMacro(ticketId, macroId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Macro ${macroId} applied to ticket ${ticketId}`, result },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Macros
  // ===========================================================================
  server.tool(
    'zendesk_search_macros',
    `Search for macros by title.

Args:
  - query: Search query for macro title
  - format: Response format

Returns:
  List of matching macros.`,
    {
      query: z.string().describe('Search query'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, format }) => {
      try {
        const result = await client.searchMacros(query);
        return formatResponse(result, format, 'macros');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
