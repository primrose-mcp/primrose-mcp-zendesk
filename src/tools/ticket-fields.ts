/**
 * Ticket Field Tools
 *
 * MCP tools for Zendesk ticket fields.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all ticket field tools
 */
export function registerTicketFieldTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Ticket Fields
  // ===========================================================================
  server.tool(
    'zendesk_list_ticket_fields',
    `List all system and custom ticket fields.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of ticket fields with type, title, and options.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listTicketFields();
        return formatResponse(result, format, 'ticket_fields');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Ticket Field
  // ===========================================================================
  server.tool(
    'zendesk_get_ticket_field',
    `Get a single ticket field by ID.

Args:
  - fieldId: The ticket field ID
  - format: Response format

Returns:
  The ticket field record with all options.`,
    {
      fieldId: z.number().int().describe('Ticket field ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ fieldId, format }) => {
      try {
        const field = await client.getTicketField(fieldId);
        return formatResponse(field, format, 'ticket_field');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
