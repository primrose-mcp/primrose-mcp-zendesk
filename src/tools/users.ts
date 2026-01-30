/**
 * User Tools
 *
 * MCP tools for Zendesk user management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all user-related tools
 */
export function registerUserTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Users
  // ===========================================================================
  server.tool(
    'zendesk_list_users',
    `List users from Zendesk with pagination.

Args:
  - page: Page number (default: 1)
  - perPage: Users per page (1-100, default: 20)
  - role: Filter by role (end-user, agent, admin)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of users with id, name, email, role.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      role: z.enum(['end-user', 'agent', 'admin']).optional().describe('Filter by role'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, role, format }) => {
      try {
        const result = await client.listUsers({ page, perPage, role });
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User
  // ===========================================================================
  server.tool(
    'zendesk_get_user',
    `Get a single user by ID.

Args:
  - userId: The user ID
  - format: Response format

Returns:
  The user record with all available fields.`,
    {
      userId: z.number().int().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, format }) => {
      try {
        const user = await client.getUser(userId);
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Current User
  // ===========================================================================
  server.tool(
    'zendesk_get_current_user',
    `Get the currently authenticated user.

Args:
  - format: Response format

Returns:
  The current user record.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const user = await client.getCurrentUser();
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Multiple Users
  // ===========================================================================
  server.tool(
    'zendesk_get_users_by_ids',
    `Get multiple users by their IDs.

Args:
  - userIds: Array of user IDs (up to 100)
  - format: Response format

Returns:
  Array of user records.`,
    {
      userIds: z.array(z.number().int()).min(1).max(100).describe('Array of user IDs'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userIds, format }) => {
      try {
        const users = await client.getUsersByIds(userIds);
        return formatResponse({ items: users, count: users.length, hasMore: false }, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create User
  // ===========================================================================
  server.tool(
    'zendesk_create_user',
    `Create a new user in Zendesk.

Args:
  - name: User name (required)
  - email: Email address
  - phone: Phone number
  - role: User role (end-user, agent, admin)
  - organizationId: Organization ID
  - externalId: External ID for integrations
  - tags: Array of tags
  - verified: Whether the user is verified

Returns:
  The created user record.`,
    {
      name: z.string().describe('User name'),
      email: z.string().email().optional().describe('Email address'),
      phone: z.string().optional().describe('Phone number'),
      role: z.enum(['end-user', 'agent', 'admin']).optional().describe('User role'),
      organizationId: z.number().int().optional().describe('Organization ID'),
      externalId: z.string().optional().describe('External ID'),
      tags: z.array(z.string()).optional().describe('Tags'),
      verified: z.boolean().optional().describe('Is verified'),
    },
    async (input) => {
      try {
        const user = await client.createUser(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User created', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update User
  // ===========================================================================
  server.tool(
    'zendesk_update_user',
    `Update an existing user.

Args:
  - userId: User ID to update
  - name: New name
  - email: New email
  - phone: New phone
  - role: New role
  - organizationId: New organization ID
  - tags: Replace tags
  - suspended: Suspend or unsuspend user

Returns:
  The updated user record.`,
    {
      userId: z.number().int().describe('User ID to update'),
      name: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      role: z.enum(['end-user', 'agent', 'admin']).optional(),
      organizationId: z.number().int().optional(),
      tags: z.array(z.string()).optional(),
      suspended: z.boolean().optional().describe('Suspend or unsuspend'),
    },
    async ({ userId, ...input }) => {
      try {
        const user = await client.updateUser(userId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User updated', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete User
  // ===========================================================================
  server.tool(
    'zendesk_delete_user',
    `Delete (soft-delete) a user from Zendesk.

Args:
  - userId: User ID to delete

Returns:
  The deleted user record.`,
    {
      userId: z.number().int().describe('User ID to delete'),
    },
    async ({ userId }) => {
      try {
        const user = await client.deleteUser(userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `User ${userId} deleted`, user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Users
  // ===========================================================================
  server.tool(
    'zendesk_search_users',
    `Search for users by query.

Args:
  - query: Search query (searches name, email, phone, external_id)
  - page: Page number
  - perPage: Users per page
  - format: Response format

Returns:
  Paginated list of matching users.`,
    {
      query: z.string().describe('Search query'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, page, perPage, format }) => {
      try {
        const result = await client.searchUsers(query, { page, perPage });
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Group Users
  // ===========================================================================
  server.tool(
    'zendesk_list_group_users',
    `List users in a specific group.

Args:
  - groupId: Group ID
  - page: Page number
  - perPage: Users per page
  - format: Response format

Returns:
  Paginated list of users in the group.`,
    {
      groupId: z.number().int().describe('Group ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ groupId, page, perPage, format }) => {
      try {
        const result = await client.listGroupUsers(groupId, { page, perPage });
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Organization Users
  // ===========================================================================
  server.tool(
    'zendesk_list_organization_users',
    `List users in a specific organization.

Args:
  - organizationId: Organization ID
  - page: Page number
  - perPage: Users per page
  - format: Response format

Returns:
  Paginated list of users in the organization.`,
    {
      organizationId: z.number().int().describe('Organization ID'),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ organizationId, page, perPage, format }) => {
      try {
        const result = await client.listOrganizationUsers(organizationId, { page, perPage });
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Suspend User
  // ===========================================================================
  server.tool(
    'zendesk_suspend_user',
    `Suspend a user account.

Args:
  - userId: User ID to suspend

Returns:
  The updated user record.`,
    {
      userId: z.number().int().describe('User ID to suspend'),
    },
    async ({ userId }) => {
      try {
        const user = await client.suspendUser(userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `User ${userId} suspended`, user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Unsuspend User
  // ===========================================================================
  server.tool(
    'zendesk_unsuspend_user',
    `Unsuspend a user account.

Args:
  - userId: User ID to unsuspend

Returns:
  The updated user record.`,
    {
      userId: z.number().int().describe('User ID to unsuspend'),
    },
    async ({ userId }) => {
      try {
        const user = await client.unsuspendUser(userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `User ${userId} unsuspended`, user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
