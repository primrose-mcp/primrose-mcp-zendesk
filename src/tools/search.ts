/**
 * Search Tools
 *
 * MCP tools for Zendesk search functionality.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all search-related tools
 */
export function registerSearchTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // Search
  // ===========================================================================
  server.tool(
    'zendesk_search',
    `Search Zendesk for tickets, users, organizations, or groups.

Args:
  - query: Search query string (supports Zendesk search syntax)
  - type: Filter by type (ticket, user, organization, group)
  - sortBy: Sort field (created_at, updated_at, priority, status, ticket_type)
  - sortOrder: Sort direction ('asc' or 'desc')
  - page: Page number (default: 1)
  - perPage: Results per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Examples:
  - "status:open" - Find open tickets
  - "type:ticket status:pending" - Find pending tickets
  - "assignee:me" - Find tickets assigned to current user
  - "requester:john@example.com" - Find tickets from a specific requester
  - "tags:urgent priority:high" - Find high priority urgent tickets
  - "created>2024-01-01" - Find items created after a date

Returns:
  Search results with count and pagination.`,
    {
      query: z.string().describe('Search query (supports Zendesk search syntax)'),
      type: z.enum(['ticket', 'user', 'organization', 'group']).optional().describe('Filter by type'),
      sortBy: z.string().optional().describe('Sort field'),
      sortOrder: z.enum(['asc', 'desc']).optional().describe('Sort direction'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, type, sortBy, sortOrder, page, perPage, format }) => {
      try {
        const fullQuery = type ? `type:${type} ${query}` : query;
        const result = await client.search({
          query: fullQuery,
          sortBy,
          sortOrder,
          page,
          perPage,
        });
        return formatResponse(
          {
            items: result.results,
            count: result.results.length,
            total: result.count,
            hasMore: !!result.nextPage,
            nextPage: result.nextPage,
            previousPage: result.previousPage,
          },
          format,
          'search_results'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Count
  // ===========================================================================
  server.tool(
    'zendesk_search_count',
    `Get the count of items matching a search query.

Args:
  - query: Search query string

Returns:
  Count of matching items.`,
    {
      query: z.string().describe('Search query'),
    },
    async ({ query }) => {
      try {
        const count = await client.searchCount(query);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ query, count }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
