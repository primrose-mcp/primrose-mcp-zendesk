/**
 * Group Tools
 *
 * MCP tools for Zendesk group management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all group-related tools
 */
export function registerGroupTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Groups
  // ===========================================================================
  server.tool(
    'zendesk_list_groups',
    `List groups from Zendesk with pagination.

Args:
  - page: Page number (default: 1)
  - perPage: Groups per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of groups.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listGroups({ page, perPage });
        return formatResponse(result, format, 'groups');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Assignable Groups
  // ===========================================================================
  server.tool(
    'zendesk_list_assignable_groups',
    `List groups that can be assigned tickets.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of assignable groups.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listAssignableGroups();
        return formatResponse(result, format, 'groups');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Group
  // ===========================================================================
  server.tool(
    'zendesk_get_group',
    `Get a single group by ID.

Args:
  - groupId: The group ID
  - format: Response format

Returns:
  The group record with all available fields.`,
    {
      groupId: z.number().int().describe('Group ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ groupId, format }) => {
      try {
        const group = await client.getGroup(groupId);
        return formatResponse(group, format, 'group');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Group
  // ===========================================================================
  server.tool(
    'zendesk_create_group',
    `Create a new group in Zendesk.

Args:
  - name: Group name (required)
  - description: Group description

Returns:
  The created group record.`,
    {
      name: z.string().describe('Group name'),
      description: z.string().optional().describe('Group description'),
    },
    async (input) => {
      try {
        const group = await client.createGroup(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Group created', group }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Group
  // ===========================================================================
  server.tool(
    'zendesk_update_group',
    `Update an existing group.

Args:
  - groupId: Group ID to update
  - name: New group name
  - description: New group description

Returns:
  The updated group record.`,
    {
      groupId: z.number().int().describe('Group ID to update'),
      name: z.string().optional(),
      description: z.string().optional(),
    },
    async ({ groupId, ...input }) => {
      try {
        const group = await client.updateGroup(groupId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Group updated', group }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Group
  // ===========================================================================
  server.tool(
    'zendesk_delete_group',
    `Delete a group from Zendesk.

Args:
  - groupId: Group ID to delete

Returns:
  Confirmation of deletion.`,
    {
      groupId: z.number().int().describe('Group ID to delete'),
    },
    async ({ groupId }) => {
      try {
        await client.deleteGroup(groupId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Group ${groupId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List User Groups
  // ===========================================================================
  server.tool(
    'zendesk_list_user_groups',
    `List groups that a specific user belongs to.

Args:
  - userId: User ID
  - format: Response format

Returns:
  List of groups the user belongs to.`,
    {
      userId: z.number().int().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, format }) => {
      try {
        const result = await client.listUserGroups(userId);
        return formatResponse(result, format, 'groups');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
