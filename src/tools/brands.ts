/**
 * Brand Tools
 *
 * MCP tools for Zendesk brands.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ZendeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all brand-related tools
 */
export function registerBrandTools(server: McpServer, client: ZendeskClient): void {
  // ===========================================================================
  // List Brands
  // ===========================================================================
  server.tool(
    'zendesk_list_brands',
    `List all brands in the account.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of brands.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.listBrands();
        return formatResponse(result, format, 'brands');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Brand
  // ===========================================================================
  server.tool(
    'zendesk_get_brand',
    `Get a single brand by ID.

Args:
  - brandId: The brand ID
  - format: Response format

Returns:
  The brand record.`,
    {
      brandId: z.number().int().describe('Brand ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ brandId, format }) => {
      try {
        const brand = await client.getBrand(brandId);
        return formatResponse(brand, format, 'brand');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
