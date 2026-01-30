/**
 * Zendesk Entity Types
 *
 * Type definitions for Zendesk API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return per page */
  perPage?: number;
  /** Page number for offset pagination */
  page?: number;
  /** Sort field */
  sortBy?: string;
  /** Sort direction */
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (if available) */
  total?: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Next page URL */
  nextPage?: string;
  /** Previous page URL */
  previousPage?: string;
}

export interface CursorPaginationParams {
  /** Page size */
  pageSize?: number;
  /** Cursor for next page */
  cursor?: string;
}

// =============================================================================
// Ticket
// =============================================================================

export type TicketStatus = 'new' | 'open' | 'pending' | 'hold' | 'solved' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TicketType = 'problem' | 'incident' | 'question' | 'task';

export interface Ticket {
  id: number;
  url?: string;
  externalId?: string;
  type?: TicketType;
  subject?: string;
  rawSubject?: string;
  description?: string;
  priority?: TicketPriority;
  status: TicketStatus;
  recipient?: string;
  requesterId?: number;
  submitterId?: number;
  assigneeId?: number;
  organizationId?: number;
  groupId?: number;
  collaboratorIds?: number[];
  followerId?: number[];
  emailCcIds?: number[];
  forumTopicId?: number;
  problemId?: number;
  hasIncidents?: boolean;
  isPublic?: boolean;
  dueAt?: string;
  tags?: string[];
  customFields?: TicketCustomField[];
  satisfactionRating?: SatisfactionRating;
  sharingAgreementIds?: number[];
  followupIds?: number[];
  ticketFormId?: number;
  brandId?: number;
  allowChannelback?: boolean;
  allowAttachments?: boolean;
  fromMessagingChannel?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TicketCustomField {
  id: number;
  value: unknown;
}

export interface TicketCreateInput {
  subject: string;
  comment: {
    body: string;
    htmlBody?: string;
    public?: boolean;
    authorId?: number;
    uploads?: string[];
  };
  requesterId?: number;
  submitterId?: number;
  assigneeId?: number;
  groupId?: number;
  organizationId?: number;
  collaboratorIds?: number[];
  type?: TicketType;
  priority?: TicketPriority;
  status?: TicketStatus;
  tags?: string[];
  externalId?: string;
  problemId?: number;
  dueAt?: string;
  customFields?: TicketCustomField[];
  ticketFormId?: number;
  brandId?: number;
}

export interface TicketUpdateInput {
  subject?: string;
  comment?: {
    body: string;
    htmlBody?: string;
    public?: boolean;
    authorId?: number;
    uploads?: string[];
  };
  requesterId?: number;
  assigneeId?: number;
  groupId?: number;
  organizationId?: number;
  collaboratorIds?: number[];
  type?: TicketType;
  priority?: TicketPriority;
  status?: TicketStatus;
  tags?: string[];
  externalId?: string;
  problemId?: number;
  dueAt?: string;
  customFields?: TicketCustomField[];
}

// =============================================================================
// Ticket Comment
// =============================================================================

export interface TicketComment {
  id: number;
  type: 'Comment' | 'VoiceComment';
  body?: string;
  htmlBody?: string;
  plainBody?: string;
  public: boolean;
  authorId: number;
  attachments?: Attachment[];
  via?: Via;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface Attachment {
  id: number;
  fileName: string;
  contentUrl: string;
  contentType: string;
  size: number;
  thumbnails?: Attachment[];
  inline?: boolean;
  deleted?: boolean;
}

export interface Via {
  channel: string;
  source?: {
    from?: Record<string, unknown>;
    to?: Record<string, unknown>;
    rel?: string;
  };
}

// =============================================================================
// User
// =============================================================================

export type UserRole = 'end-user' | 'agent' | 'admin';

export interface User {
  id: number;
  url?: string;
  name: string;
  email?: string;
  createdAt?: string;
  updatedAt?: string;
  timeZone?: string;
  iana_time_zone?: string;
  phone?: string;
  sharedPhoneNumber?: boolean;
  photo?: Attachment;
  localeId?: number;
  locale?: string;
  organizationId?: number;
  role: UserRole;
  verified?: boolean;
  externalId?: string;
  tags?: string[];
  alias?: string;
  active?: boolean;
  shared?: boolean;
  sharedAgent?: boolean;
  lastLoginAt?: string;
  twoFactorAuthEnabled?: boolean;
  signature?: string;
  details?: string;
  notes?: string;
  roleType?: number;
  customRoleId?: number;
  moderator?: boolean;
  ticketRestriction?: 'organization' | 'groups' | 'assigned' | 'requested' | null;
  onlyPrivateComments?: boolean;
  restrictedAgent?: boolean;
  suspended?: boolean;
  defaultGroupId?: number;
  reportCsv?: boolean;
  userFields?: Record<string, unknown>;
}

export interface UserCreateInput {
  name: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  organizationId?: number;
  externalId?: string;
  tags?: string[];
  alias?: string;
  details?: string;
  notes?: string;
  signature?: string;
  verified?: boolean;
  userFields?: Record<string, unknown>;
}

export interface UserUpdateInput {
  name?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  organizationId?: number;
  externalId?: string;
  tags?: string[];
  alias?: string;
  details?: string;
  notes?: string;
  signature?: string;
  verified?: boolean;
  suspended?: boolean;
  userFields?: Record<string, unknown>;
}

// =============================================================================
// Organization
// =============================================================================

export interface Organization {
  id: number;
  url?: string;
  name: string;
  sharedTickets?: boolean;
  sharedComments?: boolean;
  externalId?: string;
  domainNames?: string[];
  details?: string;
  notes?: string;
  groupId?: number;
  tags?: string[];
  organizationFields?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizationCreateInput {
  name: string;
  sharedTickets?: boolean;
  sharedComments?: boolean;
  externalId?: string;
  domainNames?: string[];
  details?: string;
  notes?: string;
  groupId?: number;
  tags?: string[];
  organizationFields?: Record<string, unknown>;
}

export interface OrganizationUpdateInput {
  name?: string;
  sharedTickets?: boolean;
  sharedComments?: boolean;
  externalId?: string;
  domainNames?: string[];
  details?: string;
  notes?: string;
  groupId?: number;
  tags?: string[];
  organizationFields?: Record<string, unknown>;
}

// =============================================================================
// Group
// =============================================================================

export interface Group {
  id: number;
  url?: string;
  name: string;
  description?: string;
  default?: boolean;
  deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GroupCreateInput {
  name: string;
  description?: string;
}

export interface GroupUpdateInput {
  name?: string;
  description?: string;
}

// =============================================================================
// View
// =============================================================================

export interface View {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  restriction?: ViewRestriction;
  conditions?: ViewConditions;
  execution?: ViewExecution;
  createdAt?: string;
  updatedAt?: string;
}

export interface ViewRestriction {
  type: 'User' | 'Group';
  id?: number;
  ids?: number[];
}

export interface ViewConditions {
  all?: ViewCondition[];
  any?: ViewCondition[];
}

export interface ViewCondition {
  field: string;
  operator: string;
  value: string | number | boolean;
}

export interface ViewExecution {
  groupBy?: string;
  groupOrder?: 'asc' | 'desc';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  group?: { id: string; title: string; order: string };
  sort?: { id: string; title: string; order: string };
  columns?: ViewColumn[];
}

export interface ViewColumn {
  id: string;
  title: string;
}

export interface ViewCount {
  viewId: number;
  url?: string;
  value: number;
  pretty?: string;
  fresh?: boolean;
}

export interface ViewRow {
  ticket: Ticket;
  [key: string]: unknown;
}

// =============================================================================
// Macro
// =============================================================================

export interface Macro {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  description?: string;
  actions: MacroAction[];
  restriction?: MacroRestriction;
  createdAt?: string;
  updatedAt?: string;
}

export interface MacroAction {
  field: string;
  value: string | string[] | number | boolean;
}

export interface MacroRestriction {
  type: 'User' | 'Group';
  id?: number;
  ids?: number[];
}

export interface MacroApplyResult {
  result: {
    ticket: Partial<Ticket>;
    comment?: {
      body?: string;
      htmlBody?: string;
      public?: boolean;
      scoped_body?: Array<[string, string]>;
    };
  };
}

// =============================================================================
// Trigger
// =============================================================================

export interface Trigger {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  description?: string;
  conditions: TriggerConditions;
  actions: TriggerAction[];
  categoryId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TriggerConditions {
  all?: TriggerCondition[];
  any?: TriggerCondition[];
}

export interface TriggerCondition {
  field: string;
  operator: string;
  value: string | number | boolean;
}

export interface TriggerAction {
  field: string;
  value: string | string[] | number | boolean;
}

// =============================================================================
// Automation
// =============================================================================

export interface Automation {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  conditions: AutomationConditions;
  actions: AutomationAction[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AutomationConditions {
  all?: AutomationCondition[];
  any?: AutomationCondition[];
}

export interface AutomationCondition {
  field: string;
  operator: string;
  value: string | number | boolean;
}

export interface AutomationAction {
  field: string;
  value: string | string[] | number | boolean;
}

// =============================================================================
// Satisfaction Rating
// =============================================================================

export type SatisfactionScore = 'offered' | 'unoffered' | 'good' | 'bad';

export interface SatisfactionRating {
  id?: number;
  url?: string;
  assigneeId?: number;
  groupId?: number;
  requesterId?: number;
  ticketId?: number;
  score: SatisfactionScore;
  comment?: string;
  reason?: string;
  reasonCode?: number;
  createdAt?: string;
  updatedAt?: string;
}

// =============================================================================
// Search
// =============================================================================

export type SearchResultType = 'ticket' | 'user' | 'organization' | 'group';

export interface SearchParams {
  query: string;
  type?: SearchResultType;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  perPage?: number;
}

export interface SearchResult {
  results: Array<Ticket | User | Organization | Group>;
  facets?: string;
  nextPage?: string;
  previousPage?: string;
  count: number;
}

// =============================================================================
// Ticket Audit
// =============================================================================

export interface TicketAudit {
  id: number;
  ticketId: number;
  authorId: number;
  createdAt: string;
  events: AuditEvent[];
  via?: Via;
  metadata?: Record<string, unknown>;
}

export interface AuditEvent {
  id: number;
  type: string;
  value?: unknown;
  previousValue?: unknown;
  fieldName?: string;
  body?: string;
  htmlBody?: string;
  public?: boolean;
  attachments?: Attachment[];
}

// =============================================================================
// Tag
// =============================================================================

export interface Tag {
  name: string;
  count?: number;
}

// =============================================================================
// Ticket Field
// =============================================================================

export type TicketFieldType =
  | 'text'
  | 'textarea'
  | 'checkbox'
  | 'date'
  | 'integer'
  | 'decimal'
  | 'regexp'
  | 'partialcreditcard'
  | 'multiselect'
  | 'tagger'
  | 'lookup';

export interface TicketField {
  id: number;
  url?: string;
  type: TicketFieldType;
  title: string;
  rawTitle?: string;
  description?: string;
  rawDescription?: string;
  position?: number;
  active?: boolean;
  required?: boolean;
  collapsedForAgents?: boolean;
  regexpForValidation?: string;
  titleInPortal?: string;
  rawTitleInPortal?: string;
  visibleInPortal?: boolean;
  editableInPortal?: boolean;
  requiredInPortal?: boolean;
  tag?: string;
  customFieldOptions?: TicketFieldOption[];
  systemFieldOptions?: TicketFieldOption[];
  removable?: boolean;
  agentDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TicketFieldOption {
  id?: number;
  name: string;
  rawName?: string;
  value: string;
  default?: boolean;
}

// =============================================================================
// Suspended Ticket
// =============================================================================

export interface SuspendedTicket {
  id: number;
  url?: string;
  author: {
    id?: number;
    name: string;
    email: string;
  };
  subject?: string;
  content?: string;
  cause: string;
  causeId: number;
  messageId?: string;
  ticketId?: number;
  recipient?: string;
  createdAt: string;
  updatedAt: string;
  via?: Via;
  brandId?: number;
}

// =============================================================================
// Brand
// =============================================================================

export interface Brand {
  id: number;
  url?: string;
  name: string;
  brandUrl?: string;
  subdomain: string;
  hostMapping?: string;
  hasHelpCenter?: boolean;
  helpCenterState?: 'enabled' | 'disabled' | 'restricted';
  active?: boolean;
  default?: boolean;
  isDeleted?: boolean;
  logo?: Attachment;
  ticketFormIds?: number[];
  signatureTemplate?: string;
  createdAt?: string;
  updatedAt?: string;
}

// =============================================================================
// Job Status
// =============================================================================

export interface JobStatus {
  id: string;
  url?: string;
  total?: number;
  progress?: number;
  status: 'queued' | 'working' | 'failed' | 'completed' | 'killed';
  message?: string;
  results?: Array<{
    id?: number;
    index?: number;
    action?: string;
    status?: string;
    success?: boolean;
    error?: string;
  }>;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
