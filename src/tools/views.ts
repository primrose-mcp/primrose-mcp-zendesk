/**
 * View Tools
 *
 * MCP tools for Zendesk views.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all view-related tools
 */
export function registerViewTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Views
  // ===========================================================================
  server.tool(
    'zendesk_list_views',
    `List all views (shared and personal) available to the current user.

Args:
  - page: Page number (default: 1)
  - perPage: Views per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of views.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listViews({ page, perPage });
        return formatResponse(result, format, 'views');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Active Views
  // ===========================================================================
  server.tool(
    'zendesk_list_active_views',
    `List only active views.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of active views.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listActiveViews();
        return formatResponse(result, format, 'views');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get View
  // ===========================================================================
  server.tool(
    'zendesk_get_view',
    `Get a single view by ID.

Args:
  - viewId: The view ID
  - format: Response format

Returns:
  The view record with conditions and execution settings.`,
    {
      viewId: z.number().int().describe('View ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ viewId, format }) => {
      try {
        const view = await client.getView(viewId);
        return formatResponse(view, format, 'view');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Execute View
  // ===========================================================================
  server.tool(
    'zendesk_execute_view',
    `Execute a view and get the results.

Args:
  - viewId: The view ID
  - page: Page number
  - perPage: Results per page
  - sortBy: Sort field
  - sortOrder: Sort direction
  - format: Response format

Returns:
  View results with tickets and column data.`,
    {
      viewId: z.number().int().describe('View ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      sortBy: z.string().optional(),
      sortOrder: z.enum(['asc', 'desc']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ viewId, page, perPage, sortBy, sortOrder, format }) => {
      try {
        const result = await client.executeView(viewId, { page, perPage, sortBy, sortOrder });
        return formatResponse(result, format, 'view_results');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get View Tickets
  // ===========================================================================
  server.tool(
    'zendesk_get_view_tickets',
    `Get tickets from a view.

Args:
  - viewId: The view ID
  - page: Page number
  - perPage: Tickets per page
  - format: Response format

Returns:
  Paginated list of tickets in the view.`,
    {
      viewId: z.number().int().describe('View ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ viewId, page, perPage, format }) => {
      try {
        const result = await client.getViewTickets(viewId, { page, perPage });
        return formatResponse(result, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get View Count
  // ===========================================================================
  server.tool(
    'zendesk_get_view_count',
    `Get the ticket count for a view.

Args:
  - viewId: The view ID

Returns:
  Ticket count for the view.`,
    {
      viewId: z.number().int().describe('View ID'),
    },
    async ({ viewId }) => {
      try {
        const count = await client.getViewCount(viewId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(count, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get View Counts
  // ===========================================================================
  server.tool(
    'zendesk_get_view_counts',
    `Get ticket counts for multiple views.

Args:
  - viewIds: Array of view IDs

Returns:
  Array of view counts.`,
    {
      viewIds: z.array(z.number().int()).min(1).describe('View IDs'),
    },
    async ({ viewIds }) => {
      try {
        const counts = await client.getViewCounts(viewIds);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ counts, total: counts.length }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Views
  // ===========================================================================
  server.tool(
    'zendesk_search_views',
    `Search for views by title.

Args:
  - query: Search query for view title
  - format: Response format

Returns:
  List of matching views.`,
    {
      query: z.string().describe('Search query'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, format }) => {
      try {
        const result = await client.searchViews(query);
        return formatResponse(result, format, 'views');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
