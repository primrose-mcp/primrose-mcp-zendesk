/**
 * Ticket Tools
 *
 * MCP tools for Zendesk ticket management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all ticket-related tools
 */
export function registerTicketTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Tickets
  // ===========================================================================
  server.tool(
    'zendesk_list_tickets',
    `List tickets from Zendesk with pagination.

Args:
  - page: Page number (default: 1)
  - perPage: Number of tickets per page (1-100, default: 20)
  - sortBy: Sort field (created_at, updated_at, priority, status, ticket_type)
  - sortOrder: Sort direction ('asc' or 'desc')
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of tickets with id, subject, status, priority, requester, assignee.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      perPage: z.number().int().min(1).max(100).default(20).describe('Tickets per page'),
      sortBy: z.string().optional().describe('Sort field'),
      sortOrder: z.enum(['asc', 'desc']).optional().describe('Sort direction'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, perPage, sortBy, sortOrder, format }) => {
      try {
        const result = await client.listTickets({ page, perPage, sortBy, sortOrder });
        return formatResponse(result, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Ticket
  // ===========================================================================
  server.tool(
    'zendesk_get_ticket',
    `Get a single ticket by ID.

Args:
  - ticketId: The ticket ID
  - format: Response format ('json' or 'markdown')

Returns:
  The ticket record with all available fields.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ ticketId, format }) => {
      try {
        const ticket = await client.getTicket(ticketId);
        return formatResponse(ticket, format, 'ticket');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Multiple Tickets
  // ===========================================================================
  server.tool(
    'zendesk_get_tickets_by_ids',
    `Get multiple tickets by their IDs.

Args:
  - ticketIds: Array of ticket IDs (up to 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Array of ticket records.`,
    {
      ticketIds: z.array(z.number().int()).min(1).max(100).describe('Array of ticket IDs'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ ticketIds, format }) => {
      try {
        const tickets = await client.getTicketsByIds(ticketIds);
        return formatResponse({ items: tickets, count: tickets.length, hasMore: false }, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Ticket
  // ===========================================================================
  server.tool(
    'zendesk_create_ticket',
    `Create a new ticket in Zendesk.

Args:
  - subject: Ticket subject (required)
  - description: Ticket description/first comment (required)
  - priority: Priority (low, normal, high, urgent)
  - status: Status (new, open, pending, hold, solved)
  - type: Ticket type (problem, incident, question, task)
  - requesterId: Requester user ID
  - assigneeId: Assignee user ID
  - groupId: Group ID
  - organizationId: Organization ID
  - tags: Array of tags
  - externalId: External ID for integrations
  - isPublic: Whether comment is public (default: true)

Returns:
  The created ticket record.`,
    {
      subject: z.string().describe('Ticket subject'),
      description: z.string().describe('Ticket description'),
      priority: z.enum(['low', 'normal', 'high', 'urgent']).optional().describe('Priority'),
      status: z.enum(['new', 'open', 'pending', 'hold', 'solved']).optional().describe('Status'),
      type: z.enum(['problem', 'incident', 'question', 'task']).optional().describe('Ticket type'),
      requesterId: z.number().int().optional().describe('Requester user ID'),
      assigneeId: z.number().int().optional().describe('Assignee user ID'),
      groupId: z.number().int().optional().describe('Group ID'),
      organizationId: z.number().int().optional().describe('Organization ID'),
      tags: z.array(z.string()).optional().describe('Tags'),
      externalId: z.string().optional().describe('External ID'),
      isPublic: z.boolean().default(true).describe('Whether comment is public'),
    },
    async (input) => {
      try {
        const ticket = await client.createTicket({
          subject: input.subject,
          comment: {
            body: input.description,
            public: input.isPublic,
          },
          priority: input.priority,
          status: input.status,
          type: input.type,
          requesterId: input.requesterId,
          assigneeId: input.assigneeId,
          groupId: input.groupId,
          organizationId: input.organizationId,
          tags: input.tags,
          externalId: input.externalId,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Ticket created', ticket }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Ticket
  // ===========================================================================
  server.tool(
    'zendesk_update_ticket',
    `Update an existing ticket.

Args:
  - ticketId: Ticket ID to update
  - subject: New subject
  - status: New status (new, open, pending, hold, solved, closed)
  - priority: New priority (low, normal, high, urgent)
  - type: New type (problem, incident, question, task)
  - assigneeId: New assignee user ID
  - groupId: New group ID
  - tags: Replace tags with new array
  - comment: Add a comment when updating
  - isPublic: Whether the comment is public (default: true)

Returns:
  The updated ticket record.`,
    {
      ticketId: z.number().int().describe('Ticket ID to update'),
      subject: z.string().optional().describe('New subject'),
      status: z.enum(['new', 'open', 'pending', 'hold', 'solved', 'closed']).optional().describe('New status'),
      priority: z.enum(['low', 'normal', 'high', 'urgent']).optional().describe('New priority'),
      type: z.enum(['problem', 'incident', 'question', 'task']).optional().describe('New type'),
      assigneeId: z.number().int().optional().describe('New assignee user ID'),
      groupId: z.number().int().optional().describe('New group ID'),
      tags: z.array(z.string()).optional().describe('Replace tags'),
      comment: z.string().optional().describe('Add a comment'),
      isPublic: z.boolean().default(true).describe('Whether comment is public'),
    },
    async ({ ticketId, comment, isPublic, ...input }) => {
      try {
        const updateInput: Parameters<typeof client.updateTicket>[1] = {
          ...input,
        };
        if (comment) {
          updateInput.comment = { body: comment, public: isPublic };
        }
        const ticket = await client.updateTicket(ticketId, updateInput);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Ticket updated', ticket }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Ticket
  // ===========================================================================
  server.tool(
    'zendesk_delete_ticket',
    `Delete a ticket from Zendesk.

Args:
  - ticketId: Ticket ID to delete

Returns:
  Confirmation of deletion.`,
    {
      ticketId: z.number().int().describe('Ticket ID to delete'),
    },
    async ({ ticketId }) => {
      try {
        await client.deleteTicket(ticketId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Ticket ${ticketId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Recent Tickets
  // ===========================================================================
  server.tool(
    'zendesk_list_recent_tickets',
    `List recently viewed tickets.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of recently viewed tickets.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listRecentTickets();
        return formatResponse(result, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List User Requested Tickets
  // ===========================================================================
  server.tool(
    'zendesk_list_user_requested_tickets',
    `List tickets requested by a specific user.

Args:
  - userId: User ID
  - page: Page number
  - perPage: Tickets per page
  - format: Response format

Returns:
  Paginated list of tickets requested by the user.`,
    {
      userId: z.number().int().describe('User ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, page, perPage, format }) => {
      try {
        const result = await client.listUserRequestedTickets(userId, { page, perPage });
        return formatResponse(result, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List User Assigned Tickets
  // ===========================================================================
  server.tool(
    'zendesk_list_user_assigned_tickets',
    `List tickets assigned to a specific user.

Args:
  - userId: User ID
  - page: Page number
  - perPage: Tickets per page
  - format: Response format

Returns:
  Paginated list of tickets assigned to the user.`,
    {
      userId: z.number().int().describe('User ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, page, perPage, format }) => {
      try {
        const result = await client.listUserAssignedTickets(userId, { page, perPage });
        return formatResponse(result, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Organization Tickets
  // ===========================================================================
  server.tool(
    'zendesk_list_organization_tickets',
    `List tickets for a specific organization.

Args:
  - organizationId: Organization ID
  - page: Page number
  - perPage: Tickets per page
  - format: Response format

Returns:
  Paginated list of tickets for the organization.`,
    {
      organizationId: z.number().int().describe('Organization ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ organizationId, page, perPage, format }) => {
      try {
        const result = await client.listOrganizationTickets(organizationId, { page, perPage });
        return formatResponse(result, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Merge Tickets
  // ===========================================================================
  server.tool(
    'zendesk_merge_tickets',
    `Merge multiple tickets into a target ticket.

Args:
  - targetTicketId: ID of the ticket to merge into
  - sourceTicketIds: Array of ticket IDs to merge from
  - targetComment: Comment to add to the target ticket
  - sourceComment: Comment to add to the source tickets

Returns:
  Job status for the merge operation.`,
    {
      targetTicketId: z.number().int().describe('Target ticket ID'),
      sourceTicketIds: z.array(z.number().int()).min(1).describe('Source ticket IDs'),
      targetComment: z.string().optional().describe('Comment for target ticket'),
      sourceComment: z.string().optional().describe('Comment for source tickets'),
    },
    async ({ targetTicketId, sourceTicketIds, targetComment, sourceComment }) => {
      try {
        const jobStatus = await client.mergeTickets(targetTicketId, sourceTicketIds, targetComment, sourceComment);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Merge job started', jobStatus }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Mark Ticket as Spam
  // ===========================================================================
  server.tool(
    'zendesk_mark_ticket_as_spam',
    `Mark a ticket as spam and suspend the requester.

Args:
  - ticketId: Ticket ID to mark as spam

Returns:
  Confirmation of spam marking.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
    },
    async ({ ticketId }) => {
      try {
        await client.markTicketAsSpam(ticketId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Ticket ${ticketId} marked as spam` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
