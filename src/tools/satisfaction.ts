/**
 * Satisfaction Rating Tools
 *
 * MCP tools for Zendesk satisfaction ratings.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all satisfaction rating tools
 */
export function registerSatisfactionTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Satisfaction Ratings
  // ===========================================================================
  server.tool(
    'zendesk_list_satisfaction_ratings',
    `List satisfaction ratings from Zendesk.

Args:
  - page: Page number (default: 1)
  - perPage: Ratings per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of satisfaction ratings.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listSatisfactionRatings({ page, perPage });
        return formatResponse(result, format, 'satisfaction_ratings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Satisfaction Rating
  // ===========================================================================
  server.tool(
    'zendesk_get_satisfaction_rating',
    `Get a single satisfaction rating by ID.

Args:
  - ratingId: The satisfaction rating ID
  - format: Response format

Returns:
  The satisfaction rating record.`,
    {
      ratingId: z.number().int().describe('Satisfaction rating ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ ratingId, format }) => {
      try {
        const rating = await client.getSatisfactionRating(ratingId);
        return formatResponse(rating, format, 'satisfaction_rating');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Satisfaction Rating
  // ===========================================================================
  server.tool(
    'zendesk_create_satisfaction_rating',
    `Create a satisfaction rating for a solved or reopened ticket.

Args:
  - ticketId: The ticket ID
  - score: Rating score ('good' or 'bad')
  - comment: Optional comment

Returns:
  The created satisfaction rating.`,
    {
      ticketId: z.number().int().describe('Ticket ID'),
      score: z.enum(['good', 'bad']).describe('Rating score'),
      comment: z.string().optional().describe('Optional comment'),
    },
    async ({ ticketId, score, comment }) => {
      try {
        const rating = await client.createSatisfactionRating(ticketId, score, comment);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Satisfaction rating created', rating },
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
