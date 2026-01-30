# Zendesk MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/zendesk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for Zendesk, enabling AI assistants to manage support tickets, users, organizations, and automate customer service workflows.

## Features

- **Tickets** - Create, update, and manage support tickets
- **Comments** - Add and manage ticket comments
- **Tags** - Organize tickets with tags
- **Users** - Manage end users and agents
- **Organizations** - Manage customer organizations
- **Groups** - Organize agents into groups
- **Views** - Access and manage ticket views
- **Macros** - Create and apply ticket macros
- **Triggers** - Configure automated ticket triggers
- **Automations** - Set up time-based automations
- **Search** - Search across tickets, users, and organizations
- **Satisfaction** - Track customer satisfaction ratings
- **Ticket Fields** - Manage custom ticket fields
- **Suspended Tickets** - Handle suspended tickets
- **Brands** - Manage multi-brand support

## Quick Start

### Recommended: Use Primrose SDK

The easiest way to use this MCP server is with the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  apiKey: process.env.PRIMROSE_API_KEY,
});

const zendeskClient = primrose.getClient('zendesk', {
  subdomain: process.env.ZENDESK_SUBDOMAIN,
  email: process.env.ZENDESK_EMAIL,
  apiToken: process.env.ZENDESK_API_TOKEN,
});
```

## Manual Installation

### Prerequisites

- Node.js 18+
- Wrangler CLI (`npm install -g wrangler`)
- Zendesk account with API access

### Setup

1. Clone and install dependencies:

```bash
git clone <repository-url>
cd primrose-mcp-zendesk
npm install
```

2. Deploy to Cloudflare Workers:

```bash
npx wrangler deploy
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Zendesk-Subdomain` | Your Zendesk subdomain (e.g., 'mycompany') |
| `X-Zendesk-Email` | Agent email address |
| `X-Zendesk-API-Token` | Zendesk API token (found in Admin > Channels > API) |

### Alternative Authentication (OAuth)

| Header | Description |
|--------|-------------|
| `X-Zendesk-Access-Token` | OAuth access token |

### Example Request

```bash
curl -X POST https://your-worker.workers.dev/mcp \
  -H "Content-Type: application/json" \
  -H "X-Zendesk-Subdomain: mycompany" \
  -H "X-Zendesk-Email: agent@example.com" \
  -H "X-Zendesk-API-Token: your-api-token" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

## Available Tools

### Ticket Tools
- `zendesk_list_tickets` - List tickets
- `zendesk_get_ticket` - Get ticket details
- `zendesk_create_ticket` - Create a new ticket
- `zendesk_update_ticket` - Update a ticket
- `zendesk_delete_ticket` - Delete a ticket
- `zendesk_merge_tickets` - Merge tickets together

### Comment Tools
- `zendesk_list_comments` - List ticket comments
- `zendesk_create_comment` - Add a comment to a ticket

### Tag Tools
- `zendesk_list_tags` - List all tags
- `zendesk_add_tags` - Add tags to a ticket
- `zendesk_remove_tags` - Remove tags from a ticket

### User Tools
- `zendesk_list_users` - List users
- `zendesk_get_user` - Get user details
- `zendesk_create_user` - Create a user
- `zendesk_update_user` - Update a user
- `zendesk_delete_user` - Delete a user
- `zendesk_get_me` - Get current user

### Organization Tools
- `zendesk_list_organizations` - List organizations
- `zendesk_get_organization` - Get organization details
- `zendesk_create_organization` - Create an organization
- `zendesk_update_organization` - Update an organization
- `zendesk_delete_organization` - Delete an organization

### Group Tools
- `zendesk_list_groups` - List agent groups
- `zendesk_get_group` - Get group details
- `zendesk_create_group` - Create a group
- `zendesk_update_group` - Update a group
- `zendesk_delete_group` - Delete a group

### View Tools
- `zendesk_list_views` - List ticket views
- `zendesk_get_view` - Get view details
- `zendesk_get_view_tickets` - Get tickets in a view
- `zendesk_get_view_count` - Get ticket count for a view

### Macro Tools
- `zendesk_list_macros` - List macros
- `zendesk_get_macro` - Get macro details
- `zendesk_apply_macro` - Apply macro to a ticket
- `zendesk_create_macro` - Create a macro

### Trigger Tools
- `zendesk_list_triggers` - List triggers
- `zendesk_get_trigger` - Get trigger details
- `zendesk_create_trigger` - Create a trigger
- `zendesk_update_trigger` - Update a trigger
- `zendesk_delete_trigger` - Delete a trigger

### Automation Tools
- `zendesk_list_automations` - List automations
- `zendesk_get_automation` - Get automation details
- `zendesk_create_automation` - Create an automation
- `zendesk_update_automation` - Update an automation

### Search Tools
- `zendesk_search` - Search tickets, users, organizations

### Satisfaction Tools
- `zendesk_list_satisfaction_ratings` - List satisfaction ratings
- `zendesk_get_satisfaction_rating` - Get rating details

### Ticket Field Tools
- `zendesk_list_ticket_fields` - List custom ticket fields
- `zendesk_get_ticket_field` - Get field details
- `zendesk_create_ticket_field` - Create a custom field

### Suspended Ticket Tools
- `zendesk_list_suspended_tickets` - List suspended tickets
- `zendesk_recover_suspended_ticket` - Recover a suspended ticket
- `zendesk_delete_suspended_ticket` - Delete a suspended ticket

### Brand Tools
- `zendesk_list_brands` - List brands
- `zendesk_get_brand` - Get brand details

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Type check
npm run typecheck

# Deploy
npm run deploy
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Zendesk API Documentation](https://developer.zendesk.com/api-reference/)
- [Zendesk Developer Portal](https://developer.zendesk.com)
- [Model Context Protocol](https://modelcontextprotocol.io)
