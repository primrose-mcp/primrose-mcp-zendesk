/**
 * Comment Tools
 *
 * MCP tools for Zendesk ticket comments and audits.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all comment-related tools
 */
export function registerCommentTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Ticket Comments
  // ===========================================================================
  server.tool(
    'zendesk_list_ticket_comments',
    `List comments on a ticket.

Args:
  - ticketId: The ticket ID
  - page: Page number
  - perPage: Comments per page
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of comments with body, author, public/private status.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ ticketId, page, perPage, format }) => {
      try {
        const result = await client.listTicketComments(ticketId, { page, perPage });
        return formatResponse(result, format, 'comments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Ticket Comment
  // ===========================================================================
  server.tool(
    'zendesk_add_ticket_comment',
    `Add a comment to a ticket.

Args:
  - ticketId: The ticket ID
  - body: Comment body text
  - isPublic: Whether the comment is public (true) or internal note (false)
  - authorId: Author user ID (optional, defaults to authenticated user)

Returns:
  The updated ticket record.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      body: z.string().describe('Comment body'),
      isPublic: z.boolean().default(true).describe('Public comment or internal note'),
      authorId: z.number().int().optional().describe('Author user ID'),
    },
    async ({ ticketId, body, isPublic, authorId }) => {
      try {
        const ticket = await client.addTicketComment(ticketId, body, isPublic, authorId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: isPublic ? 'Public comment added' : 'Internal note added', ticket },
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
  // Make Comment Private
  // ===========================================================================
  server.tool(
    'zendesk_make_comment_private',
    `Convert a public comment to a private internal note.

Args:
  - ticketId: The ticket ID
  - commentId: The comment ID

Returns:
  Confirmation of the change.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      commentId: z.number().int().describe('Comment ID'),
    },
    async ({ ticketId, commentId }) => {
      try {
        await client.makeCommentPrivate(ticketId, commentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Comment ${commentId} made private` },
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
  // List Ticket Audits
  // ===========================================================================
  server.tool(
    'zendesk_list_ticket_audits',
    `List audit events for a ticket (change history).

Args:
  - ticketId: The ticket ID
  - page: Page number
  - perPage: Audits per page
  - format: Response format

Returns:
  Paginated list of audit events showing ticket changes.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ ticketId, page, perPage, format }) => {
      try {
        const result = await client.listTicketAudits(ticketId, { page, perPage });
        return formatResponse(result, format, 'audits');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
