/**
 * Organization Tools
 *
 * MCP tools for Zendesk organization management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all organization-related tools
 */
export function registerOrganizationTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Organizations
  // ===========================================================================
  server.tool(
    'zendesk_list_organizations',
    `List organizations from Zendesk with pagination.

Args:
  - page: Page number (default: 1)
  - perPage: Organizations per page (1-100, default: 20)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of organizations.`,
    {
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ page, perPage, format }) => {
      try {
        const result = await client.listOrganizations({ page, perPage });
        return formatResponse(result, format, 'organizations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Organization
  // ===========================================================================
  server.tool(
    'zendesk_get_organization',
    `Get a single organization by ID.

Args:
  - organizationId: The organization ID
  - format: Response format

Returns:
  The organization record with all available fields.`,
    {
      organizationId: z.number().int().describe('Organization ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ organizationId, format }) => {
      try {
        const organization = await client.getOrganization(organizationId);
        return formatResponse(organization, format, 'organization');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Organization
  // ===========================================================================
  server.tool(
    'zendesk_create_organization',
    `Create a new organization in Zendesk.

Args:
  - name: Organization name (required)
  - domainNames: Array of domain names
  - details: Details about the organization
  - notes: Notes about the organization
  - groupId: Default group ID
  - sharedTickets: Allow users to see each other's tickets
  - sharedComments: Allow users to see each other's comments
  - externalId: External ID for integrations
  - tags: Array of tags

Returns:
  The created organization record.`,
    {
      name: z.string().describe('Organization name'),
      domainNames: z.array(z.string()).optional().describe('Domain names'),
      details: z.string().optional().describe('Details'),
      notes: z.string().optional().describe('Notes'),
      groupId: z.number().int().optional().describe('Default group ID'),
      sharedTickets: z.boolean().optional().describe('Share tickets'),
      sharedComments: z.boolean().optional().describe('Share comments'),
      externalId: z.string().optional().describe('External ID'),
      tags: z.array(z.string()).optional().describe('Tags'),
    },
    async (input) => {
      try {
        const organization = await client.createOrganization(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Organization created', organization }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Organization
  // ===========================================================================
  server.tool(
    'zendesk_update_organization',
    `Update an existing organization.

Args:
  - organizationId: Organization ID to update
  - name: New name
  - domainNames: New domain names
  - details: New details
  - notes: New notes
  - groupId: New default group ID
  - sharedTickets: Enable/disable shared tickets
  - sharedComments: Enable/disable shared comments
  - tags: Replace tags

Returns:
  The updated organization record.`,
    {
      organizationId: z.number().int().describe('Organization ID to update'),
      name: z.string().optional(),
      domainNames: z.array(z.string()).optional(),
      details: z.string().optional(),
      notes: z.string().optional(),
      groupId: z.number().int().optional(),
      sharedTickets: z.boolean().optional(),
      sharedComments: z.boolean().optional(),
      tags: z.array(z.string()).optional(),
    },
    async ({ organizationId, ...input }) => {
      try {
        const organization = await client.updateOrganization(organizationId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Organization updated', organization }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Organization
  // ===========================================================================
  server.tool(
    'zendesk_delete_organization',
    `Delete an organization from Zendesk.

Args:
  - organizationId: Organization ID to delete

Returns:
  Confirmation of deletion.`,
    {
      organizationId: z.number().int().describe('Organization ID to delete'),
    },
    async ({ organizationId }) => {
      try {
        await client.deleteOrganization(organizationId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Organization ${organizationId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Organizations
  // ===========================================================================
  server.tool(
    'zendesk_search_organizations',
    `Search for organizations by name or external ID.

Args:
  - query: Search query
  - format: Response format

Returns:
  List of matching organizations.`,
    {
      query: z.string().describe('Search query'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, format }) => {
      try {
        const result = await client.searchOrganizations(query);
        return formatResponse(result, format, 'organizations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Autocomplete Organizations
  // ===========================================================================
  server.tool(
    'zendesk_autocomplete_organizations',
    `Autocomplete organization names.

Args:
  - name: Organization name prefix

Returns:
  List of matching organizations.`,
    {
      name: z.string().describe('Organization name prefix'),
    },
    async ({ name }) => {
      try {
        const organizations = await client.autocompleteOrganizations(name);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ organizations, count: organizations.length }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
