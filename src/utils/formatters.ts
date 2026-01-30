/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  Automation,
  Group,
  Macro,
  Organization,
  PaginatedResponse,
  ResponseFormat,
  SatisfactionRating,
  Tag,
  Ticket,
  TicketComment,
  TicketField,
  Trigger,
  User,
  View,
} from '../types/entities.js';
import { ZendeskApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof ZendeskApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (data.total !== undefined) {
    lines.push(`**Total:** ${data.total} | **Showing:** ${data.count}`);
  } else {
    lines.push(`**Showing:** ${data.count}`);
  }

  if (data.hasMore) {
    lines.push('**More available:** Yes');
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  switch (entityType) {
    case 'tickets':
      lines.push(formatTicketsTable(data.items as Ticket[]));
      break;
    case 'users':
      lines.push(formatUsersTable(data.items as User[]));
      break;
    case 'organizations':
      lines.push(formatOrganizationsTable(data.items as Organization[]));
      break;
    case 'groups':
      lines.push(formatGroupsTable(data.items as Group[]));
      break;
    case 'views':
      lines.push(formatViewsTable(data.items as View[]));
      break;
    case 'macros':
      lines.push(formatMacrosTable(data.items as Macro[]));
      break;
    case 'triggers':
      lines.push(formatTriggersTable(data.items as Trigger[]));
      break;
    case 'automations':
      lines.push(formatAutomationsTable(data.items as Automation[]));
      break;
    case 'comments':
      lines.push(formatCommentsTable(data.items as TicketComment[]));
      break;
    case 'satisfaction_ratings':
      lines.push(formatSatisfactionRatingsTable(data.items as SatisfactionRating[]));
      break;
    case 'tags':
      lines.push(formatTagsTable(data.items as Tag[]));
      break;
    case 'ticket_fields':
      lines.push(formatTicketFieldsTable(data.items as TicketField[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format tickets as Markdown table
 */
function formatTicketsTable(tickets: Ticket[]): string {
  const lines: string[] = [];
  lines.push('| ID | Subject | Status | Priority | Requester | Assignee |');
  lines.push('|---|---|---|---|---|---|');

  for (const ticket of tickets) {
    lines.push(
      `| ${ticket.id} | ${ticket.subject || '-'} | ${ticket.status} | ${ticket.priority || '-'} | ${ticket.requesterId || '-'} | ${ticket.assigneeId || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format users as Markdown table
 */
function formatUsersTable(users: User[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Email | Role | Active |');
  lines.push('|---|---|---|---|---|');

  for (const user of users) {
    lines.push(
      `| ${user.id} | ${user.name} | ${user.email || '-'} | ${user.role} | ${user.active ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format organizations as Markdown table
 */
function formatOrganizationsTable(organizations: Organization[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Domains | Details |');
  lines.push('|---|---|---|---|');

  for (const org of organizations) {
    lines.push(
      `| ${org.id} | ${org.name} | ${org.domainNames?.join(', ') || '-'} | ${org.details || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format groups as Markdown table
 */
function formatGroupsTable(groups: Group[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Description | Default |');
  lines.push('|---|---|---|---|');

  for (const group of groups) {
    lines.push(
      `| ${group.id} | ${group.name} | ${group.description || '-'} | ${group.default ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format views as Markdown table
 */
function formatViewsTable(views: View[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Active | Position |');
  lines.push('|---|---|---|---|');

  for (const view of views) {
    lines.push(
      `| ${view.id} | ${view.title} | ${view.active ? 'Yes' : 'No'} | ${view.position ?? '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format macros as Markdown table
 */
function formatMacrosTable(macros: Macro[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Active | Actions |');
  lines.push('|---|---|---|---|');

  for (const macro of macros) {
    lines.push(
      `| ${macro.id} | ${macro.title} | ${macro.active ? 'Yes' : 'No'} | ${macro.actions.length} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format triggers as Markdown table
 */
function formatTriggersTable(triggers: Trigger[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Active | Actions |');
  lines.push('|---|---|---|---|');

  for (const trigger of triggers) {
    lines.push(
      `| ${trigger.id} | ${trigger.title} | ${trigger.active ? 'Yes' : 'No'} | ${trigger.actions.length} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format automations as Markdown table
 */
function formatAutomationsTable(automations: Automation[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Active | Actions |');
  lines.push('|---|---|---|---|');

  for (const automation of automations) {
    lines.push(
      `| ${automation.id} | ${automation.title} | ${automation.active ? 'Yes' : 'No'} | ${automation.actions.length} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format comments as Markdown table
 */
function formatCommentsTable(comments: TicketComment[]): string {
  const lines: string[] = [];
  lines.push('| ID | Author | Public | Created |');
  lines.push('|---|---|---|---|');

  for (const comment of comments) {
    lines.push(
      `| ${comment.id} | ${comment.authorId} | ${comment.public ? 'Yes' : 'No'} | ${comment.createdAt} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format satisfaction ratings as Markdown table
 */
function formatSatisfactionRatingsTable(ratings: SatisfactionRating[]): string {
  const lines: string[] = [];
  lines.push('| ID | Ticket | Score | Comment |');
  lines.push('|---|---|---|---|');

  for (const rating of ratings) {
    lines.push(
      `| ${rating.id} | ${rating.ticketId || '-'} | ${rating.score} | ${rating.comment || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format tags as Markdown table
 */
function formatTagsTable(tags: Tag[]): string {
  const lines: string[] = [];
  lines.push('| Name | Count |');
  lines.push('|---|---|');

  for (const tag of tags) {
    lines.push(`| ${tag.name} | ${tag.count ?? '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format ticket fields as Markdown table
 */
function formatTicketFieldsTable(fields: TicketField[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Type | Required | Active |');
  lines.push('|---|---|---|---|---|');

  for (const field of fields) {
    lines.push(
      `| ${field.id} | ${field.title} | ${field.type} | ${field.required ? 'Yes' : 'No'} | ${field.active ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5);

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
