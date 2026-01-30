/**
 * Tag Tools
 *
 * MCP tools for Zendesk tag management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all tag-related tools
 */
export function registerTagTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Tags
  // ===========================================================================
  server.tool(
    'zendesk_list_tags',
    `List all tags in the account.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of tags with their usage counts.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listTags();
        return formatResponse(result, format, 'tags');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Autocomplete Tags
  // ===========================================================================
  server.tool(
    'zendesk_autocomplete_tags',
    `Search for tags by name prefix.

Args:
  - name: Tag name prefix (minimum 2 characters)

Returns:
  Array of matching tag names.`,
    {
      name: z.string().min(2).describe('Tag name prefix'),
    },
    async ({ name }) => {
      try {
        const tags = await client.autocompleteTags(name);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ tags: tags.map((t) => t.name), count: tags.length }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Ticket Tags
  // ===========================================================================
  server.tool(
    'zendesk_list_ticket_tags',
    `List tags on a specific ticket.

Args:
  - ticketId: The ticket ID

Returns:
  Array of tag names on the ticket.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
    },
    async ({ ticketId }) => {
      try {
        const tags = await client.listTicketTags(ticketId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ ticketId, tags, count: tags.length }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Ticket Tags
  // ===========================================================================
  server.tool(
    'zendesk_add_ticket_tags',
    `Add tags to a ticket (keeps existing tags).

Args:
  - ticketId: The ticket ID
  - tags: Array of tags to add

Returns:
  Updated array of all tags on the ticket.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      tags: z.array(z.string()).min(1).describe('Tags to add'),
    },
    async ({ ticketId, tags }) => {
      try {
        const updatedTags = await client.addTicketTags(ticketId, tags);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Tags added', ticketId, tags: updatedTags },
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
  // Set Ticket Tags
  // ===========================================================================
  server.tool(
    'zendesk_set_ticket_tags',
    `Replace all tags on a ticket.

Args:
  - ticketId: The ticket ID
  - tags: Array of tags (replaces all existing)

Returns:
  Updated array of tags on the ticket.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      tags: z.array(z.string()).describe('Tags to set (replaces existing)'),
    },
    async ({ ticketId, tags }) => {
      try {
        const updatedTags = await client.setTicketTags(ticketId, tags);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Tags replaced', ticketId, tags: updatedTags },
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
  // Remove Ticket Tags
  // ===========================================================================
  server.tool(
    'zendesk_remove_ticket_tags',
    `Remove specific tags from a ticket.

Args:
  - ticketId: The ticket ID
  - tags: Array of tags to remove

Returns:
  Updated array of remaining tags on the ticket.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      tags: z.array(z.string()).min(1).describe('Tags to remove'),
    },
    async ({ ticketId, tags }) => {
      try {
        const updatedTags = await client.removeTicketTags(ticketId, tags);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Tags removed', ticketId, tags: updatedTags },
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
