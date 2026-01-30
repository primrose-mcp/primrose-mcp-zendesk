/**
 * Suspended Ticket Tools
 *
 * MCP tools for Zendesk suspended tickets.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all suspended ticket tools
 */
export function registerSuspendedTicketTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Suspended Tickets
  // ===========================================================================
  server.tool(
    'zendesk_list_suspended_tickets',
    `List suspended tickets from Zendesk.

Args:
  - page: Page number (default: 1)
  - perPage: Tickets per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of suspended tickets.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listSuspendedTickets({ page, perPage });
        return formatResponse(result, format, 'suspended_tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Suspended Ticket
  // ===========================================================================
  server.tool(
    'zendesk_get_suspended_ticket',
    `Get a single suspended ticket by ID.

Args:
  - ticketId: The suspended ticket ID
  - format: Response format

Returns:
  The suspended ticket record.`,
    {
      ticketId: z.number().int().describe('Suspended ticket ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ ticketId, format }) => {
      try {
        const ticket = await client.getSuspendedTicket(ticketId);
        return formatResponse(ticket, format, 'suspended_ticket');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Recover Suspended Ticket
  // ===========================================================================
  server.tool(
    'zendesk_recover_suspended_ticket',
    `Recover a suspended ticket (convert to regular ticket).

Args:
  - ticketId: The suspended ticket ID

Returns:
  The recovered ticket record.`,
    {
      ticketId: z.number().int().describe('Suspended ticket ID'),
    },
    async ({ ticketId }) => {
      try {
        const ticket = await client.recoverSuspendedTicket(ticketId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Suspended ticket recovered', ticket },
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
  // Delete Suspended Ticket
  // ===========================================================================
  server.tool(
    'zendesk_delete_suspended_ticket',
    `Delete a suspended ticket.

Args:
  - ticketId: The suspended ticket ID

Returns:
  Confirmation of deletion.`,
    {
      ticketId: z.number().int().describe('Suspended ticket ID'),
    },
    async ({ ticketId }) => {
      try {
        await client.deleteSuspendedTicket(ticketId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Suspended ticket ${ticketId} deleted` },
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
}
