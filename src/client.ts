/**
 * Zendesk API Client
 *
 * Handles all HTTP communication with the Zendesk API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type {
  Attachment,
  Automation,
  Brand,
  Group,
  GroupCreateInput,
  GroupUpdateInput,
  JobStatus,
  Macro,
  MacroApplyResult,
  Organization,
  OrganizationCreateInput,
  OrganizationUpdateInput,
  PaginatedResponse,
  PaginationParams,
  SatisfactionRating,
  SearchParams,
  SearchResult,
  SuspendedTicket,
  Tag,
  Ticket,
  TicketAudit,
  TicketComment,
  TicketCreateInput,
  TicketField,
  TicketUpdateInput,
  Trigger,
  User,
  UserCreateInput,
  UserUpdateInput,
  Via,
  View,
  ViewCount,
  ViewRow,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import {
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  UnprocessableEntityError,
  ZendeskApiError,
} from './utils/errors.js';

// =============================================================================
// Zendesk Client Interface
// =============================================================================

export interface ZendeskClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string; user?: User }>;

  // Tickets
  listTickets(params?: PaginationParams): Promise<PaginatedResponse<Ticket>>;
  getTicket(ticketId: number): Promise<Ticket>;
  createTicket(input: TicketCreateInput): Promise<Ticket>;
  updateTicket(ticketId: number, input: TicketUpdateInput): Promise<Ticket>;
  deleteTicket(ticketId: number): Promise<void>;
  getTicketsByIds(ticketIds: number[]): Promise<Ticket[]>;
  listRecentTickets(): Promise<PaginatedResponse<Ticket>>;
  listUserRequestedTickets(userId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>>;
  listUserAssignedTickets(userId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>>;
  listOrganizationTickets(organizationId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>>;
  mergeTickets(targetTicketId: number, sourceTicketIds: number[], targetComment?: string, sourceComment?: string): Promise<JobStatus>;
  markTicketAsSpam(ticketId: number): Promise<void>;

  // Ticket Comments
  listTicketComments(ticketId: number, params?: PaginationParams): Promise<PaginatedResponse<TicketComment>>;
  addTicketComment(ticketId: number, body: string, isPublic?: boolean, authorId?: number): Promise<Ticket>;
  makeCommentPrivate(ticketId: number, commentId: number): Promise<void>;

  // Ticket Audits
  listTicketAudits(ticketId: number, params?: PaginationParams): Promise<PaginatedResponse<TicketAudit>>;

  // Ticket Tags
  listTicketTags(ticketId: number): Promise<string[]>;
  addTicketTags(ticketId: number, tags: string[]): Promise<string[]>;
  setTicketTags(ticketId: number, tags: string[]): Promise<string[]>;
  removeTicketTags(ticketId: number, tags: string[]): Promise<string[]>;

  // Users
  listUsers(params?: PaginationParams & { role?: string }): Promise<PaginatedResponse<User>>;
  getUser(userId: number): Promise<User>;
  getCurrentUser(): Promise<User>;
  createUser(input: UserCreateInput): Promise<User>;
  updateUser(userId: number, input: UserUpdateInput): Promise<User>;
  deleteUser(userId: number): Promise<User>;
  searchUsers(query: string, params?: PaginationParams): Promise<PaginatedResponse<User>>;
  getUsersByIds(userIds: number[]): Promise<User[]>;
  listGroupUsers(groupId: number, params?: PaginationParams): Promise<PaginatedResponse<User>>;
  listOrganizationUsers(organizationId: number, params?: PaginationParams): Promise<PaginatedResponse<User>>;
  suspendUser(userId: number): Promise<User>;
  unsuspendUser(userId: number): Promise<User>;

  // Organizations
  listOrganizations(params?: PaginationParams): Promise<PaginatedResponse<Organization>>;
  getOrganization(organizationId: number): Promise<Organization>;
  createOrganization(input: OrganizationCreateInput): Promise<Organization>;
  updateOrganization(organizationId: number, input: OrganizationUpdateInput): Promise<Organization>;
  deleteOrganization(organizationId: number): Promise<void>;
  searchOrganizations(query: string): Promise<PaginatedResponse<Organization>>;
  autocompleteOrganizations(name: string): Promise<Organization[]>;

  // Groups
  listGroups(params?: PaginationParams): Promise<PaginatedResponse<Group>>;
  getGroup(groupId: number): Promise<Group>;
  createGroup(input: GroupCreateInput): Promise<Group>;
  updateGroup(groupId: number, input: GroupUpdateInput): Promise<Group>;
  deleteGroup(groupId: number): Promise<void>;
  listAssignableGroups(): Promise<PaginatedResponse<Group>>;
  listUserGroups(userId: number): Promise<PaginatedResponse<Group>>;

  // Views
  listViews(params?: PaginationParams): Promise<PaginatedResponse<View>>;
  listActiveViews(): Promise<PaginatedResponse<View>>;
  getView(viewId: number): Promise<View>;
  executeView(viewId: number, params?: PaginationParams): Promise<{ rows: ViewRow[]; columns: Array<{ id: string; title: string }> }>;
  getViewTickets(viewId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>>;
  getViewCount(viewId: number): Promise<ViewCount>;
  getViewCounts(viewIds: number[]): Promise<ViewCount[]>;
  searchViews(query: string): Promise<PaginatedResponse<View>>;

  // Macros
  listMacros(params?: PaginationParams): Promise<PaginatedResponse<Macro>>;
  listActiveMacros(): Promise<PaginatedResponse<Macro>>;
  getMacro(macroId: number): Promise<Macro>;
  applyMacro(ticketId: number, macroId: number): Promise<MacroApplyResult>;
  searchMacros(query: string): Promise<PaginatedResponse<Macro>>;

  // Triggers
  listTriggers(params?: PaginationParams): Promise<PaginatedResponse<Trigger>>;
  listActiveTriggers(): Promise<PaginatedResponse<Trigger>>;
  getTrigger(triggerId: number): Promise<Trigger>;
  searchTriggers(query: string): Promise<PaginatedResponse<Trigger>>;

  // Automations
  listAutomations(params?: PaginationParams): Promise<PaginatedResponse<Automation>>;
  listActiveAutomations(): Promise<PaginatedResponse<Automation>>;
  getAutomation(automationId: number): Promise<Automation>;
  searchAutomations(query: string): Promise<PaginatedResponse<Automation>>;

  // Search
  search(params: SearchParams): Promise<SearchResult>;
  searchCount(query: string): Promise<number>;

  // Satisfaction Ratings
  listSatisfactionRatings(params?: PaginationParams): Promise<PaginatedResponse<SatisfactionRating>>;
  getSatisfactionRating(ratingId: number): Promise<SatisfactionRating>;
  createSatisfactionRating(ticketId: number, score: 'good' | 'bad', comment?: string): Promise<SatisfactionRating>;

  // Tags
  listTags(): Promise<PaginatedResponse<Tag>>;
  autocompleteTags(name: string): Promise<Tag[]>;

  // Ticket Fields
  listTicketFields(): Promise<PaginatedResponse<TicketField>>;
  getTicketField(fieldId: number): Promise<TicketField>;

  // Suspended Tickets
  listSuspendedTickets(params?: PaginationParams): Promise<PaginatedResponse<SuspendedTicket>>;
  getSuspendedTicket(ticketId: number): Promise<SuspendedTicket>;
  recoverSuspendedTicket(ticketId: number): Promise<Ticket>;
  deleteSuspendedTicket(ticketId: number): Promise<void>;

  // Brands
  listBrands(): Promise<PaginatedResponse<Brand>>;
  getBrand(brandId: number): Promise<Brand>;

  // Job Status
  getJobStatus(jobId: string): Promise<JobStatus>;
}

// =============================================================================
// Zendesk Client Implementation
// =============================================================================

class ZendeskClientImpl implements ZendeskClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    this.baseUrl = `https://${credentials.subdomain}.zendesk.com/api/v2`;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (this.credentials.accessToken) {
      return {
        Authorization: `Bearer ${this.credentials.accessToken}`,
        'Content-Type': 'application/json',
      };
    }

    if (this.credentials.email && this.credentials.apiToken) {
      const credentials = btoa(`${this.credentials.email}/token:${this.credentials.apiToken}`);
      return {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/json',
      };
    }

    throw new AuthenticationError(
      'No credentials provided. Include X-Zendesk-Access-Token or both X-Zendesk-Email and X-Zendesk-API-Token headers.'
    );
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your API credentials.');
    }

    if (response.status === 404) {
      throw new NotFoundError('Resource', endpoint);
    }

    if (response.status === 422) {
      const errorBody = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      throw new UnprocessableEntityError(
        (errorBody.error as string) || (errorBody.description as string) || 'Unprocessable entity',
        errorBody.details as Record<string, unknown>
      );
    }

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.error || errorJson.description || errorJson.message || message;
      } catch {
        // Use default message
      }
      throw new ZendeskApiError(message, response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private buildQueryString(params: Record<string, unknown>): string {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        query.set(key, String(value));
      }
    }
    return query.toString();
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string; user?: User }> {
    try {
      const response = await this.request<{ user: ZendeskApiUser }>('/users/me.json');
      const user = this.mapUser(response.user);
      return { connected: true, message: `Connected as ${user.name} (${user.email})`, user };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Tickets
  // ===========================================================================

  async listTickets(params?: PaginationParams): Promise<PaginatedResponse<Ticket>> {
    const query = this.buildQueryString({
      page: params?.page,
      per_page: params?.perPage,
      sort_by: params?.sortBy,
      sort_order: params?.sortOrder,
    });
    const response = await this.request<ZendeskTicketsResponse>(`/tickets.json${query ? `?${query}` : ''}`);
    return this.mapTicketsResponse(response);
  }

  async getTicket(ticketId: number): Promise<Ticket> {
    const response = await this.request<{ ticket: ZendeskApiTicket }>(`/tickets/${ticketId}.json`);
    return this.mapTicket(response.ticket);
  }

  async createTicket(input: TicketCreateInput): Promise<Ticket> {
    const response = await this.request<{ ticket: ZendeskApiTicket }>('/tickets.json', {
      method: 'POST',
      body: JSON.stringify({ ticket: this.mapTicketInput(input) }),
    });
    return this.mapTicket(response.ticket);
  }

  async updateTicket(ticketId: number, input: TicketUpdateInput): Promise<Ticket> {
    const response = await this.request<{ ticket: ZendeskApiTicket }>(`/tickets/${ticketId}.json`, {
      method: 'PUT',
      body: JSON.stringify({ ticket: this.mapTicketUpdateInput(input) }),
    });
    return this.mapTicket(response.ticket);
  }

  async deleteTicket(ticketId: number): Promise<void> {
    await this.request(`/tickets/${ticketId}.json`, { method: 'DELETE' });
  }

  async getTicketsByIds(ticketIds: number[]): Promise<Ticket[]> {
    const response = await this.request<{ tickets: ZendeskApiTicket[] }>(
      `/tickets/show_many.json?ids=${ticketIds.join(',')}`
    );
    return response.tickets.map((t) => this.mapTicket(t));
  }

  async listRecentTickets(): Promise<PaginatedResponse<Ticket>> {
    const response = await this.request<ZendeskTicketsResponse>('/tickets/recent.json');
    return this.mapTicketsResponse(response);
  }

  async listUserRequestedTickets(userId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskTicketsResponse>(
      `/users/${userId}/tickets/requested.json${query ? `?${query}` : ''}`
    );
    return this.mapTicketsResponse(response);
  }

  async listUserAssignedTickets(userId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskTicketsResponse>(
      `/users/${userId}/tickets/assigned.json${query ? `?${query}` : ''}`
    );
    return this.mapTicketsResponse(response);
  }

  async listOrganizationTickets(organizationId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskTicketsResponse>(
      `/organizations/${organizationId}/tickets.json${query ? `?${query}` : ''}`
    );
    return this.mapTicketsResponse(response);
  }

  async mergeTickets(
    targetTicketId: number,
    sourceTicketIds: number[],
    targetComment?: string,
    sourceComment?: string
  ): Promise<JobStatus> {
    const response = await this.request<{ job_status: ZendeskApiJobStatus }>(
      `/tickets/${targetTicketId}/merge.json`,
      {
        method: 'POST',
        body: JSON.stringify({
          ids: sourceTicketIds,
          target_comment: targetComment,
          source_comment: sourceComment,
        }),
      }
    );
    return this.mapJobStatus(response.job_status);
  }

  async markTicketAsSpam(ticketId: number): Promise<void> {
    await this.request(`/tickets/${ticketId}/mark_as_spam.json`, { method: 'PUT' });
  }

  // ===========================================================================
  // Ticket Comments
  // ===========================================================================

  async listTicketComments(ticketId: number, params?: PaginationParams): Promise<PaginatedResponse<TicketComment>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskCommentsResponse>(
      `/tickets/${ticketId}/comments.json${query ? `?${query}` : ''}`
    );
    return {
      items: response.comments.map((c) => this.mapComment(c)),
      count: response.comments.length,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  async addTicketComment(
    ticketId: number,
    body: string,
    isPublic = true,
    authorId?: number
  ): Promise<Ticket> {
    const comment: Record<string, unknown> = { body, public: isPublic };
    if (authorId) comment.author_id = authorId;

    const response = await this.request<{ ticket: ZendeskApiTicket }>(`/tickets/${ticketId}.json`, {
      method: 'PUT',
      body: JSON.stringify({ ticket: { comment } }),
    });
    return this.mapTicket(response.ticket);
  }

  async makeCommentPrivate(ticketId: number, commentId: number): Promise<void> {
    await this.request(`/tickets/${ticketId}/comments/${commentId}/make_private.json`, {
      method: 'PUT',
    });
  }

  // ===========================================================================
  // Ticket Audits
  // ===========================================================================

  async listTicketAudits(ticketId: number, params?: PaginationParams): Promise<PaginatedResponse<TicketAudit>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskAuditsResponse>(
      `/tickets/${ticketId}/audits.json${query ? `?${query}` : ''}`
    );
    return {
      items: response.audits.map((a) => this.mapAudit(a)),
      count: response.audits.length,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  // ===========================================================================
  // Ticket Tags
  // ===========================================================================

  async listTicketTags(ticketId: number): Promise<string[]> {
    const response = await this.request<{ tags: string[] }>(`/tickets/${ticketId}/tags.json`);
    return response.tags;
  }

  async addTicketTags(ticketId: number, tags: string[]): Promise<string[]> {
    const response = await this.request<{ tags: string[] }>(`/tickets/${ticketId}/tags.json`, {
      method: 'PUT',
      body: JSON.stringify({ tags }),
    });
    return response.tags;
  }

  async setTicketTags(ticketId: number, tags: string[]): Promise<string[]> {
    const response = await this.request<{ tags: string[] }>(`/tickets/${ticketId}/tags.json`, {
      method: 'POST',
      body: JSON.stringify({ tags }),
    });
    return response.tags;
  }

  async removeTicketTags(ticketId: number, tags: string[]): Promise<string[]> {
    const response = await this.request<{ tags: string[] }>(`/tickets/${ticketId}/tags.json`, {
      method: 'DELETE',
      body: JSON.stringify({ tags }),
    });
    return response.tags;
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async listUsers(params?: PaginationParams & { role?: string }): Promise<PaginatedResponse<User>> {
    const query = this.buildQueryString({
      page: params?.page,
      per_page: params?.perPage,
      role: params?.role,
    });
    const response = await this.request<ZendeskUsersResponse>(`/users.json${query ? `?${query}` : ''}`);
    return this.mapUsersResponse(response);
  }

  async getUser(userId: number): Promise<User> {
    const response = await this.request<{ user: ZendeskApiUser }>(`/users/${userId}.json`);
    return this.mapUser(response.user);
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.request<{ user: ZendeskApiUser }>('/users/me.json');
    return this.mapUser(response.user);
  }

  async createUser(input: UserCreateInput): Promise<User> {
    const response = await this.request<{ user: ZendeskApiUser }>('/users.json', {
      method: 'POST',
      body: JSON.stringify({ user: this.mapUserInput(input) }),
    });
    return this.mapUser(response.user);
  }

  async updateUser(userId: number, input: UserUpdateInput): Promise<User> {
    const response = await this.request<{ user: ZendeskApiUser }>(`/users/${userId}.json`, {
      method: 'PUT',
      body: JSON.stringify({ user: this.mapUserInput(input) }),
    });
    return this.mapUser(response.user);
  }

  async deleteUser(userId: number): Promise<User> {
    const response = await this.request<{ user: ZendeskApiUser }>(`/users/${userId}.json`, {
      method: 'DELETE',
    });
    return this.mapUser(response.user);
  }

  async searchUsers(query: string, params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const queryString = this.buildQueryString({
      query,
      page: params?.page,
      per_page: params?.perPage,
    });
    const response = await this.request<ZendeskUsersResponse>(`/users/search.json?${queryString}`);
    return this.mapUsersResponse(response);
  }

  async getUsersByIds(userIds: number[]): Promise<User[]> {
    const response = await this.request<{ users: ZendeskApiUser[] }>(
      `/users/show_many.json?ids=${userIds.join(',')}`
    );
    return response.users.map((u) => this.mapUser(u));
  }

  async listGroupUsers(groupId: number, params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskUsersResponse>(
      `/groups/${groupId}/users.json${query ? `?${query}` : ''}`
    );
    return this.mapUsersResponse(response);
  }

  async listOrganizationUsers(organizationId: number, params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskUsersResponse>(
      `/organizations/${organizationId}/users.json${query ? `?${query}` : ''}`
    );
    return this.mapUsersResponse(response);
  }

  async suspendUser(userId: number): Promise<User> {
    const response = await this.request<{ user: ZendeskApiUser }>(`/users/${userId}.json`, {
      method: 'PUT',
      body: JSON.stringify({ user: { suspended: true } }),
    });
    return this.mapUser(response.user);
  }

  async unsuspendUser(userId: number): Promise<User> {
    const response = await this.request<{ user: ZendeskApiUser }>(`/users/${userId}.json`, {
      method: 'PUT',
      body: JSON.stringify({ user: { suspended: false } }),
    });
    return this.mapUser(response.user);
  }

  // ===========================================================================
  // Organizations
  // ===========================================================================

  async listOrganizations(params?: PaginationParams): Promise<PaginatedResponse<Organization>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskOrganizationsResponse>(
      `/organizations.json${query ? `?${query}` : ''}`
    );
    return this.mapOrganizationsResponse(response);
  }

  async getOrganization(organizationId: number): Promise<Organization> {
    const response = await this.request<{ organization: ZendeskApiOrganization }>(
      `/organizations/${organizationId}.json`
    );
    return this.mapOrganization(response.organization);
  }

  async createOrganization(input: OrganizationCreateInput): Promise<Organization> {
    const response = await this.request<{ organization: ZendeskApiOrganization }>('/organizations.json', {
      method: 'POST',
      body: JSON.stringify({ organization: this.mapOrganizationInput(input) }),
    });
    return this.mapOrganization(response.organization);
  }

  async updateOrganization(organizationId: number, input: OrganizationUpdateInput): Promise<Organization> {
    const response = await this.request<{ organization: ZendeskApiOrganization }>(
      `/organizations/${organizationId}.json`,
      {
        method: 'PUT',
        body: JSON.stringify({ organization: this.mapOrganizationInput(input) }),
      }
    );
    return this.mapOrganization(response.organization);
  }

  async deleteOrganization(organizationId: number): Promise<void> {
    await this.request(`/organizations/${organizationId}.json`, { method: 'DELETE' });
  }

  async searchOrganizations(query: string): Promise<PaginatedResponse<Organization>> {
    const response = await this.request<ZendeskOrganizationsResponse>(
      `/organizations/search.json?name=${encodeURIComponent(query)}`
    );
    return this.mapOrganizationsResponse(response);
  }

  async autocompleteOrganizations(name: string): Promise<Organization[]> {
    const response = await this.request<{ organizations: ZendeskApiOrganization[] }>(
      `/organizations/autocomplete.json?name=${encodeURIComponent(name)}`
    );
    return response.organizations.map((o) => this.mapOrganization(o));
  }

  // ===========================================================================
  // Groups
  // ===========================================================================

  async listGroups(params?: PaginationParams): Promise<PaginatedResponse<Group>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskGroupsResponse>(`/groups.json${query ? `?${query}` : ''}`);
    return this.mapGroupsResponse(response);
  }

  async getGroup(groupId: number): Promise<Group> {
    const response = await this.request<{ group: ZendeskApiGroup }>(`/groups/${groupId}.json`);
    return this.mapGroup(response.group);
  }

  async createGroup(input: GroupCreateInput): Promise<Group> {
    const response = await this.request<{ group: ZendeskApiGroup }>('/groups.json', {
      method: 'POST',
      body: JSON.stringify({ group: { name: input.name, description: input.description } }),
    });
    return this.mapGroup(response.group);
  }

  async updateGroup(groupId: number, input: GroupUpdateInput): Promise<Group> {
    const response = await this.request<{ group: ZendeskApiGroup }>(`/groups/${groupId}.json`, {
      method: 'PUT',
      body: JSON.stringify({ group: { name: input.name, description: input.description } }),
    });
    return this.mapGroup(response.group);
  }

  async deleteGroup(groupId: number): Promise<void> {
    await this.request(`/groups/${groupId}.json`, { method: 'DELETE' });
  }

  async listAssignableGroups(): Promise<PaginatedResponse<Group>> {
    const response = await this.request<ZendeskGroupsResponse>('/groups/assignable.json');
    return this.mapGroupsResponse(response);
  }

  async listUserGroups(userId: number): Promise<PaginatedResponse<Group>> {
    const response = await this.request<ZendeskGroupsResponse>(`/users/${userId}/groups.json`);
    return this.mapGroupsResponse(response);
  }

  // ===========================================================================
  // Views
  // ===========================================================================

  async listViews(params?: PaginationParams): Promise<PaginatedResponse<View>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskViewsResponse>(`/views.json${query ? `?${query}` : ''}`);
    return this.mapViewsResponse(response);
  }

  async listActiveViews(): Promise<PaginatedResponse<View>> {
    const response = await this.request<ZendeskViewsResponse>('/views/active.json');
    return this.mapViewsResponse(response);
  }

  async getView(viewId: number): Promise<View> {
    const response = await this.request<{ view: ZendeskApiView }>(`/views/${viewId}.json`);
    return this.mapView(response.view);
  }

  async executeView(
    viewId: number,
    params?: PaginationParams
  ): Promise<{ rows: ViewRow[]; columns: Array<{ id: string; title: string }> }> {
    const query = this.buildQueryString({
      page: params?.page,
      per_page: params?.perPage,
      sort_by: params?.sortBy,
      sort_order: params?.sortOrder,
    });
    const response = await this.request<ZendeskViewExecuteResponse>(
      `/views/${viewId}/execute.json${query ? `?${query}` : ''}`
    );
    return {
      rows: response.rows.map((r) => ({ ...r, ticket: this.mapTicket(r.ticket) })),
      columns: response.columns,
    };
  }

  async getViewTickets(viewId: number, params?: PaginationParams): Promise<PaginatedResponse<Ticket>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskTicketsResponse>(
      `/views/${viewId}/tickets.json${query ? `?${query}` : ''}`
    );
    return this.mapTicketsResponse(response);
  }

  async getViewCount(viewId: number): Promise<ViewCount> {
    const response = await this.request<{ view_count: ZendeskApiViewCount }>(
      `/views/${viewId}/count.json`
    );
    return this.mapViewCount(response.view_count);
  }

  async getViewCounts(viewIds: number[]): Promise<ViewCount[]> {
    const response = await this.request<{ view_counts: ZendeskApiViewCount[] }>(
      `/views/count_many.json?ids=${viewIds.join(',')}`
    );
    return response.view_counts.map((c) => this.mapViewCount(c));
  }

  async searchViews(query: string): Promise<PaginatedResponse<View>> {
    const response = await this.request<ZendeskViewsResponse>(
      `/views/search.json?query=${encodeURIComponent(query)}`
    );
    return this.mapViewsResponse(response);
  }

  // ===========================================================================
  // Macros
  // ===========================================================================

  async listMacros(params?: PaginationParams): Promise<PaginatedResponse<Macro>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskMacrosResponse>(`/macros.json${query ? `?${query}` : ''}`);
    return this.mapMacrosResponse(response);
  }

  async listActiveMacros(): Promise<PaginatedResponse<Macro>> {
    const response = await this.request<ZendeskMacrosResponse>('/macros/active.json');
    return this.mapMacrosResponse(response);
  }

  async getMacro(macroId: number): Promise<Macro> {
    const response = await this.request<{ macro: ZendeskApiMacro }>(`/macros/${macroId}.json`);
    return this.mapMacro(response.macro);
  }

  async applyMacro(ticketId: number, macroId: number): Promise<MacroApplyResult> {
    const response = await this.request<{ result: MacroApplyResult['result'] }>(
      `/tickets/${ticketId}/macros/${macroId}/apply.json`
    );
    return { result: response.result };
  }

  async searchMacros(query: string): Promise<PaginatedResponse<Macro>> {
    const response = await this.request<ZendeskMacrosResponse>(
      `/macros/search.json?query=${encodeURIComponent(query)}`
    );
    return this.mapMacrosResponse(response);
  }

  // ===========================================================================
  // Triggers
  // ===========================================================================

  async listTriggers(params?: PaginationParams): Promise<PaginatedResponse<Trigger>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskTriggersResponse>(`/triggers.json${query ? `?${query}` : ''}`);
    return this.mapTriggersResponse(response);
  }

  async listActiveTriggers(): Promise<PaginatedResponse<Trigger>> {
    const response = await this.request<ZendeskTriggersResponse>('/triggers/active.json');
    return this.mapTriggersResponse(response);
  }

  async getTrigger(triggerId: number): Promise<Trigger> {
    const response = await this.request<{ trigger: ZendeskApiTrigger }>(`/triggers/${triggerId}.json`);
    return this.mapTrigger(response.trigger);
  }

  async searchTriggers(query: string): Promise<PaginatedResponse<Trigger>> {
    const response = await this.request<ZendeskTriggersResponse>(
      `/triggers/search.json?query=${encodeURIComponent(query)}`
    );
    return this.mapTriggersResponse(response);
  }

  // ===========================================================================
  // Automations
  // ===========================================================================

  async listAutomations(params?: PaginationParams): Promise<PaginatedResponse<Automation>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskAutomationsResponse>(
      `/automations.json${query ? `?${query}` : ''}`
    );
    return this.mapAutomationsResponse(response);
  }

  async listActiveAutomations(): Promise<PaginatedResponse<Automation>> {
    const response = await this.request<ZendeskAutomationsResponse>('/automations/active.json');
    return this.mapAutomationsResponse(response);
  }

  async getAutomation(automationId: number): Promise<Automation> {
    const response = await this.request<{ automation: ZendeskApiAutomation }>(
      `/automations/${automationId}.json`
    );
    return this.mapAutomation(response.automation);
  }

  async searchAutomations(query: string): Promise<PaginatedResponse<Automation>> {
    const response = await this.request<ZendeskAutomationsResponse>(
      `/automations/search.json?query=${encodeURIComponent(query)}`
    );
    return this.mapAutomationsResponse(response);
  }

  // ===========================================================================
  // Search
  // ===========================================================================

  async search(params: SearchParams): Promise<SearchResult> {
    const query = this.buildQueryString({
      query: params.query,
      sort_by: params.sortBy,
      sort_order: params.sortOrder,
      page: params.page,
      per_page: params.perPage,
    });
    const response = await this.request<ZendeskSearchResponse>(`/search.json?${query}`);
    return {
      results: response.results,
      count: response.count,
      nextPage: response.next_page,
      previousPage: response.previous_page,
      facets: response.facets,
    };
  }

  async searchCount(query: string): Promise<number> {
    const response = await this.request<{ count: number }>(
      `/search/count.json?query=${encodeURIComponent(query)}`
    );
    return response.count;
  }

  // ===========================================================================
  // Satisfaction Ratings
  // ===========================================================================

  async listSatisfactionRatings(params?: PaginationParams): Promise<PaginatedResponse<SatisfactionRating>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskSatisfactionRatingsResponse>(
      `/satisfaction_ratings.json${query ? `?${query}` : ''}`
    );
    return {
      items: response.satisfaction_ratings.map((r) => this.mapSatisfactionRating(r)),
      count: response.satisfaction_ratings.length,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  async getSatisfactionRating(ratingId: number): Promise<SatisfactionRating> {
    const response = await this.request<{ satisfaction_rating: ZendeskApiSatisfactionRating }>(
      `/satisfaction_ratings/${ratingId}.json`
    );
    return this.mapSatisfactionRating(response.satisfaction_rating);
  }

  async createSatisfactionRating(
    ticketId: number,
    score: 'good' | 'bad',
    comment?: string
  ): Promise<SatisfactionRating> {
    const response = await this.request<{ satisfaction_rating: ZendeskApiSatisfactionRating }>(
      `/tickets/${ticketId}/satisfaction_rating.json`,
      {
        method: 'POST',
        body: JSON.stringify({ satisfaction_rating: { score, comment } }),
      }
    );
    return this.mapSatisfactionRating(response.satisfaction_rating);
  }

  // ===========================================================================
  // Tags
  // ===========================================================================

  async listTags(): Promise<PaginatedResponse<Tag>> {
    const response = await this.request<{ tags: ZendeskApiTag[]; count: number; next_page?: string }>(
      '/tags.json'
    );
    return {
      items: response.tags.map((t) => ({ name: t.name, count: t.count })),
      count: response.tags.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
    };
  }

  async autocompleteTags(name: string): Promise<Tag[]> {
    const response = await this.request<{ tags: string[] }>(
      `/autocomplete/tags.json?name=${encodeURIComponent(name)}`
    );
    return response.tags.map((t) => ({ name: t }));
  }

  // ===========================================================================
  // Ticket Fields
  // ===========================================================================

  async listTicketFields(): Promise<PaginatedResponse<TicketField>> {
    const response = await this.request<ZendeskTicketFieldsResponse>('/ticket_fields.json');
    return {
      items: response.ticket_fields.map((f) => this.mapTicketField(f)),
      count: response.ticket_fields.length,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
    };
  }

  async getTicketField(fieldId: number): Promise<TicketField> {
    const response = await this.request<{ ticket_field: ZendeskApiTicketField }>(
      `/ticket_fields/${fieldId}.json`
    );
    return this.mapTicketField(response.ticket_field);
  }

  // ===========================================================================
  // Suspended Tickets
  // ===========================================================================

  async listSuspendedTickets(params?: PaginationParams): Promise<PaginatedResponse<SuspendedTicket>> {
    const query = this.buildQueryString({ page: params?.page, per_page: params?.perPage });
    const response = await this.request<ZendeskSuspendedTicketsResponse>(
      `/suspended_tickets.json${query ? `?${query}` : ''}`
    );
    return {
      items: response.suspended_tickets.map((t) => this.mapSuspendedTicket(t)),
      count: response.suspended_tickets.length,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  async getSuspendedTicket(ticketId: number): Promise<SuspendedTicket> {
    const response = await this.request<{ suspended_ticket: ZendeskApiSuspendedTicket }>(
      `/suspended_tickets/${ticketId}.json`
    );
    return this.mapSuspendedTicket(response.suspended_ticket);
  }

  async recoverSuspendedTicket(ticketId: number): Promise<Ticket> {
    const response = await this.request<{ ticket: ZendeskApiTicket }>(
      `/suspended_tickets/${ticketId}/recover.json`,
      { method: 'PUT' }
    );
    return this.mapTicket(response.ticket);
  }

  async deleteSuspendedTicket(ticketId: number): Promise<void> {
    await this.request(`/suspended_tickets/${ticketId}.json`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Brands
  // ===========================================================================

  async listBrands(): Promise<PaginatedResponse<Brand>> {
    const response = await this.request<ZendeskBrandsResponse>('/brands.json');
    return {
      items: response.brands.map((b) => this.mapBrand(b)),
      count: response.brands.length,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
    };
  }

  async getBrand(brandId: number): Promise<Brand> {
    const response = await this.request<{ brand: ZendeskApiBrand }>(`/brands/${brandId}.json`);
    return this.mapBrand(response.brand);
  }

  // ===========================================================================
  // Job Status
  // ===========================================================================

  async getJobStatus(jobId: string): Promise<JobStatus> {
    const response = await this.request<{ job_status: ZendeskApiJobStatus }>(
      `/job_statuses/${jobId}.json`
    );
    return this.mapJobStatus(response.job_status);
  }

  // ===========================================================================
  // Mapping Functions
  // ===========================================================================

  private mapTicket(t: ZendeskApiTicket): Ticket {
    return {
      id: t.id,
      url: t.url,
      externalId: t.external_id,
      type: t.type,
      subject: t.subject,
      rawSubject: t.raw_subject,
      description: t.description,
      priority: t.priority,
      status: t.status,
      recipient: t.recipient,
      requesterId: t.requester_id,
      submitterId: t.submitter_id,
      assigneeId: t.assignee_id,
      organizationId: t.organization_id,
      groupId: t.group_id,
      collaboratorIds: t.collaborator_ids,
      followerId: t.follower_ids,
      emailCcIds: t.email_cc_ids,
      forumTopicId: t.forum_topic_id,
      problemId: t.problem_id,
      hasIncidents: t.has_incidents,
      isPublic: t.is_public,
      dueAt: t.due_at,
      tags: t.tags,
      customFields: t.custom_fields?.map((f) => ({ id: f.id, value: f.value })),
      satisfactionRating: t.satisfaction_rating ? this.mapSatisfactionRating(t.satisfaction_rating) : undefined,
      sharingAgreementIds: t.sharing_agreement_ids,
      followupIds: t.followup_ids,
      ticketFormId: t.ticket_form_id,
      brandId: t.brand_id,
      allowChannelback: t.allow_channelback,
      allowAttachments: t.allow_attachments,
      fromMessagingChannel: t.from_messaging_channel,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
    };
  }

  private mapTicketInput(input: TicketCreateInput): Record<string, unknown> {
    return {
      subject: input.subject,
      comment: {
        body: input.comment.body,
        html_body: input.comment.htmlBody,
        public: input.comment.public,
        author_id: input.comment.authorId,
        uploads: input.comment.uploads,
      },
      requester_id: input.requesterId,
      submitter_id: input.submitterId,
      assignee_id: input.assigneeId,
      group_id: input.groupId,
      organization_id: input.organizationId,
      collaborator_ids: input.collaboratorIds,
      type: input.type,
      priority: input.priority,
      status: input.status,
      tags: input.tags,
      external_id: input.externalId,
      problem_id: input.problemId,
      due_at: input.dueAt,
      custom_fields: input.customFields,
      ticket_form_id: input.ticketFormId,
      brand_id: input.brandId,
    };
  }

  private mapTicketUpdateInput(input: TicketUpdateInput): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    if (input.subject !== undefined) result.subject = input.subject;
    if (input.comment) {
      result.comment = {
        body: input.comment.body,
        html_body: input.comment.htmlBody,
        public: input.comment.public,
        author_id: input.comment.authorId,
        uploads: input.comment.uploads,
      };
    }
    if (input.requesterId !== undefined) result.requester_id = input.requesterId;
    if (input.assigneeId !== undefined) result.assignee_id = input.assigneeId;
    if (input.groupId !== undefined) result.group_id = input.groupId;
    if (input.organizationId !== undefined) result.organization_id = input.organizationId;
    if (input.collaboratorIds !== undefined) result.collaborator_ids = input.collaboratorIds;
    if (input.type !== undefined) result.type = input.type;
    if (input.priority !== undefined) result.priority = input.priority;
    if (input.status !== undefined) result.status = input.status;
    if (input.tags !== undefined) result.tags = input.tags;
    if (input.externalId !== undefined) result.external_id = input.externalId;
    if (input.problemId !== undefined) result.problem_id = input.problemId;
    if (input.dueAt !== undefined) result.due_at = input.dueAt;
    if (input.customFields !== undefined) result.custom_fields = input.customFields;

    return result;
  }

  private mapTicketsResponse(response: ZendeskTicketsResponse): PaginatedResponse<Ticket> {
    return {
      items: response.tickets.map((t) => this.mapTicket(t)),
      count: response.tickets.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapAttachment(a: { id: number; file_name: string; content_url: string; content_type: string; size: number; thumbnails?: Array<{ id: number; file_name: string; content_url: string; content_type: string; size: number }>; inline?: boolean; deleted?: boolean }): Attachment {
    return {
      id: a.id,
      fileName: a.file_name,
      contentUrl: a.content_url,
      contentType: a.content_type,
      size: a.size,
      thumbnails: a.thumbnails?.map((t) => ({
        id: t.id,
        fileName: t.file_name,
        contentUrl: t.content_url,
        contentType: t.content_type,
        size: t.size,
      })),
      inline: a.inline,
      deleted: a.deleted,
    };
  }

  private mapComment(c: ZendeskApiComment): TicketComment {
    return {
      id: c.id,
      type: c.type,
      body: c.body,
      htmlBody: c.html_body,
      plainBody: c.plain_body,
      public: c.public,
      authorId: c.author_id,
      attachments: c.attachments?.map((a) => this.mapAttachment(a)),
      via: c.via,
      metadata: c.metadata,
      createdAt: c.created_at,
    };
  }

  private mapAudit(a: ZendeskApiAudit): TicketAudit {
    return {
      id: a.id,
      ticketId: a.ticket_id,
      authorId: a.author_id,
      createdAt: a.created_at,
      events: a.events.map((e) => ({
        id: e.id,
        type: e.type,
        value: e.value,
        previousValue: e.previous_value,
        fieldName: e.field_name,
        body: e.body,
        htmlBody: e.html_body,
        public: e.public,
        attachments: e.attachments?.map((att) => ({
          id: att.id,
          fileName: att.file_name,
          contentUrl: att.content_url,
          contentType: att.content_type,
          size: att.size,
        })),
      })),
      via: a.via,
      metadata: a.metadata,
    };
  }

  private mapUser(u: ZendeskApiUser): User {
    return {
      id: u.id,
      url: u.url,
      name: u.name,
      email: u.email,
      createdAt: u.created_at,
      updatedAt: u.updated_at,
      timeZone: u.time_zone,
      iana_time_zone: u.iana_time_zone,
      phone: u.phone,
      sharedPhoneNumber: u.shared_phone_number,
      photo: u.photo ? this.mapAttachment(u.photo) : undefined,
      localeId: u.locale_id,
      locale: u.locale,
      organizationId: u.organization_id,
      role: u.role,
      verified: u.verified,
      externalId: u.external_id,
      tags: u.tags,
      alias: u.alias,
      active: u.active,
      shared: u.shared,
      sharedAgent: u.shared_agent,
      lastLoginAt: u.last_login_at,
      twoFactorAuthEnabled: u.two_factor_auth_enabled,
      signature: u.signature,
      details: u.details,
      notes: u.notes,
      roleType: u.role_type,
      customRoleId: u.custom_role_id,
      moderator: u.moderator,
      ticketRestriction: u.ticket_restriction,
      onlyPrivateComments: u.only_private_comments,
      restrictedAgent: u.restricted_agent,
      suspended: u.suspended,
      defaultGroupId: u.default_group_id,
      reportCsv: u.report_csv,
      userFields: u.user_fields,
    };
  }

  private mapUserInput(input: UserCreateInput | UserUpdateInput): Record<string, unknown> {
    return {
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      organization_id: input.organizationId,
      external_id: input.externalId,
      tags: input.tags,
      alias: input.alias,
      details: input.details,
      notes: input.notes,
      signature: input.signature,
      verified: input.verified,
      suspended: (input as UserUpdateInput).suspended,
      user_fields: input.userFields,
    };
  }

  private mapUsersResponse(response: ZendeskUsersResponse): PaginatedResponse<User> {
    return {
      items: response.users.map((u) => this.mapUser(u)),
      count: response.users.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapOrganization(o: ZendeskApiOrganization): Organization {
    return {
      id: o.id,
      url: o.url,
      name: o.name,
      sharedTickets: o.shared_tickets,
      sharedComments: o.shared_comments,
      externalId: o.external_id,
      domainNames: o.domain_names,
      details: o.details,
      notes: o.notes,
      groupId: o.group_id,
      tags: o.tags,
      organizationFields: o.organization_fields,
      createdAt: o.created_at,
      updatedAt: o.updated_at,
    };
  }

  private mapOrganizationInput(input: OrganizationCreateInput | OrganizationUpdateInput): Record<string, unknown> {
    return {
      name: input.name,
      shared_tickets: input.sharedTickets,
      shared_comments: input.sharedComments,
      external_id: input.externalId,
      domain_names: input.domainNames,
      details: input.details,
      notes: input.notes,
      group_id: input.groupId,
      tags: input.tags,
      organization_fields: input.organizationFields,
    };
  }

  private mapOrganizationsResponse(response: ZendeskOrganizationsResponse): PaginatedResponse<Organization> {
    return {
      items: response.organizations.map((o) => this.mapOrganization(o)),
      count: response.organizations.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapGroup(g: ZendeskApiGroup): Group {
    return {
      id: g.id,
      url: g.url,
      name: g.name,
      description: g.description,
      default: g.default,
      deleted: g.deleted,
      createdAt: g.created_at,
      updatedAt: g.updated_at,
    };
  }

  private mapGroupsResponse(response: ZendeskGroupsResponse): PaginatedResponse<Group> {
    return {
      items: response.groups.map((g) => this.mapGroup(g)),
      count: response.groups.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapView(v: ZendeskApiView): View {
    return {
      id: v.id,
      url: v.url,
      title: v.title,
      active: v.active,
      position: v.position,
      restriction: v.restriction,
      conditions: v.conditions,
      execution: v.execution,
      createdAt: v.created_at,
      updatedAt: v.updated_at,
    };
  }

  private mapViewsResponse(response: ZendeskViewsResponse): PaginatedResponse<View> {
    return {
      items: response.views.map((v) => this.mapView(v)),
      count: response.views.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapViewCount(c: ZendeskApiViewCount): ViewCount {
    return {
      viewId: c.view_id,
      url: c.url,
      value: c.value,
      pretty: c.pretty,
      fresh: c.fresh,
    };
  }

  private mapMacro(m: ZendeskApiMacro): Macro {
    return {
      id: m.id,
      url: m.url,
      title: m.title,
      active: m.active,
      position: m.position,
      description: m.description,
      actions: m.actions,
      restriction: m.restriction,
      createdAt: m.created_at,
      updatedAt: m.updated_at,
    };
  }

  private mapMacrosResponse(response: ZendeskMacrosResponse): PaginatedResponse<Macro> {
    return {
      items: response.macros.map((m) => this.mapMacro(m)),
      count: response.macros.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapTrigger(t: ZendeskApiTrigger): Trigger {
    return {
      id: t.id,
      url: t.url,
      title: t.title,
      active: t.active,
      position: t.position,
      description: t.description,
      conditions: t.conditions,
      actions: t.actions,
      categoryId: t.category_id,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
    };
  }

  private mapTriggersResponse(response: ZendeskTriggersResponse): PaginatedResponse<Trigger> {
    return {
      items: response.triggers.map((t) => this.mapTrigger(t)),
      count: response.triggers.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapAutomation(a: ZendeskApiAutomation): Automation {
    return {
      id: a.id,
      url: a.url,
      title: a.title,
      active: a.active,
      position: a.position,
      conditions: a.conditions,
      actions: a.actions,
      createdAt: a.created_at,
      updatedAt: a.updated_at,
    };
  }

  private mapAutomationsResponse(response: ZendeskAutomationsResponse): PaginatedResponse<Automation> {
    return {
      items: response.automations.map((a) => this.mapAutomation(a)),
      count: response.automations.length,
      total: response.count,
      hasMore: !!response.next_page,
      nextPage: response.next_page,
      previousPage: response.previous_page,
    };
  }

  private mapSatisfactionRating(r: ZendeskApiSatisfactionRating): SatisfactionRating {
    return {
      id: r.id,
      url: r.url,
      assigneeId: r.assignee_id,
      groupId: r.group_id,
      requesterId: r.requester_id,
      ticketId: r.ticket_id,
      score: r.score,
      comment: r.comment,
      reason: r.reason,
      reasonCode: r.reason_code,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  private mapTicketField(f: ZendeskApiTicketField): TicketField {
    return {
      id: f.id,
      url: f.url,
      type: f.type,
      title: f.title,
      rawTitle: f.raw_title,
      description: f.description,
      rawDescription: f.raw_description,
      position: f.position,
      active: f.active,
      required: f.required,
      collapsedForAgents: f.collapsed_for_agents,
      regexpForValidation: f.regexp_for_validation,
      titleInPortal: f.title_in_portal,
      rawTitleInPortal: f.raw_title_in_portal,
      visibleInPortal: f.visible_in_portal,
      editableInPortal: f.editable_in_portal,
      requiredInPortal: f.required_in_portal,
      tag: f.tag,
      customFieldOptions: f.custom_field_options,
      systemFieldOptions: f.system_field_options,
      removable: f.removable,
      agentDescription: f.agent_description,
      createdAt: f.created_at,
      updatedAt: f.updated_at,
    };
  }

  private mapSuspendedTicket(t: ZendeskApiSuspendedTicket): SuspendedTicket {
    return {
      id: t.id,
      url: t.url,
      author: t.author,
      subject: t.subject,
      content: t.content,
      cause: t.cause,
      causeId: t.cause_id,
      messageId: t.message_id,
      ticketId: t.ticket_id,
      recipient: t.recipient,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      via: t.via,
      brandId: t.brand_id,
    };
  }

  private mapBrand(b: ZendeskApiBrand): Brand {
    return {
      id: b.id,
      url: b.url,
      name: b.name,
      brandUrl: b.brand_url,
      subdomain: b.subdomain,
      hostMapping: b.host_mapping,
      hasHelpCenter: b.has_help_center,
      helpCenterState: b.help_center_state,
      active: b.active,
      default: b.default,
      isDeleted: b.is_deleted,
      logo: b.logo ? this.mapAttachment(b.logo) : undefined,
      ticketFormIds: b.ticket_form_ids,
      signatureTemplate: b.signature_template,
      createdAt: b.created_at,
      updatedAt: b.updated_at,
    };
  }

  private mapJobStatus(j: ZendeskApiJobStatus): JobStatus {
    return {
      id: j.id,
      url: j.url,
      total: j.total,
      progress: j.progress,
      status: j.status,
      message: j.message,
      results: j.results,
    };
  }
}

// =============================================================================
// Zendesk API Response Types (internal)
// =============================================================================

interface ZendeskApiTicket {
  id: number;
  url?: string;
  external_id?: string;
  type?: 'problem' | 'incident' | 'question' | 'task';
  subject?: string;
  raw_subject?: string;
  description?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  status: 'new' | 'open' | 'pending' | 'hold' | 'solved' | 'closed';
  recipient?: string;
  requester_id?: number;
  submitter_id?: number;
  assignee_id?: number;
  organization_id?: number;
  group_id?: number;
  collaborator_ids?: number[];
  follower_ids?: number[];
  email_cc_ids?: number[];
  forum_topic_id?: number;
  problem_id?: number;
  has_incidents?: boolean;
  is_public?: boolean;
  due_at?: string;
  tags?: string[];
  custom_fields?: Array<{ id: number; value: unknown }>;
  satisfaction_rating?: ZendeskApiSatisfactionRating;
  sharing_agreement_ids?: number[];
  followup_ids?: number[];
  ticket_form_id?: number;
  brand_id?: number;
  allow_channelback?: boolean;
  allow_attachments?: boolean;
  from_messaging_channel?: boolean;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskTicketsResponse {
  tickets: ZendeskApiTicket[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiComment {
  id: number;
  type: 'Comment' | 'VoiceComment';
  body?: string;
  html_body?: string;
  plain_body?: string;
  public: boolean;
  author_id: number;
  attachments?: Array<{
    id: number;
    file_name: string;
    content_url: string;
    content_type: string;
    size: number;
    thumbnails?: Array<{ id: number; file_name: string; content_url: string; content_type: string; size: number }>;
    inline?: boolean;
    deleted?: boolean;
  }>;
  via?: Via;
  metadata?: Record<string, unknown>;
  created_at: string;
}

interface ZendeskCommentsResponse {
  comments: ZendeskApiComment[];
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiAudit {
  id: number;
  ticket_id: number;
  author_id: number;
  created_at: string;
  events: Array<{
    id: number;
    type: string;
    value?: unknown;
    previous_value?: unknown;
    field_name?: string;
    body?: string;
    html_body?: string;
    public?: boolean;
    attachments?: Array<{ id: number; file_name: string; content_url: string; content_type: string; size: number }>;
  }>;
  via?: Via;
  metadata?: Record<string, unknown>;
}

interface ZendeskAuditsResponse {
  audits: ZendeskApiAudit[];
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiUser {
  id: number;
  url?: string;
  name: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
  time_zone?: string;
  iana_time_zone?: string;
  phone?: string;
  shared_phone_number?: boolean;
  photo?: { id: number; file_name: string; content_url: string; content_type: string; size: number };
  locale_id?: number;
  locale?: string;
  organization_id?: number;
  role: 'end-user' | 'agent' | 'admin';
  verified?: boolean;
  external_id?: string;
  tags?: string[];
  alias?: string;
  active?: boolean;
  shared?: boolean;
  shared_agent?: boolean;
  last_login_at?: string;
  two_factor_auth_enabled?: boolean;
  signature?: string;
  details?: string;
  notes?: string;
  role_type?: number;
  custom_role_id?: number;
  moderator?: boolean;
  ticket_restriction?: 'organization' | 'groups' | 'assigned' | 'requested' | null;
  only_private_comments?: boolean;
  restricted_agent?: boolean;
  suspended?: boolean;
  default_group_id?: number;
  report_csv?: boolean;
  user_fields?: Record<string, unknown>;
}

interface ZendeskUsersResponse {
  users: ZendeskApiUser[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiOrganization {
  id: number;
  url?: string;
  name: string;
  shared_tickets?: boolean;
  shared_comments?: boolean;
  external_id?: string;
  domain_names?: string[];
  details?: string;
  notes?: string;
  group_id?: number;
  tags?: string[];
  organization_fields?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskOrganizationsResponse {
  organizations: ZendeskApiOrganization[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiGroup {
  id: number;
  url?: string;
  name: string;
  description?: string;
  default?: boolean;
  deleted?: boolean;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskGroupsResponse {
  groups: ZendeskApiGroup[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiView {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  restriction?: { type: 'User' | 'Group'; id?: number; ids?: number[] };
  conditions?: { all?: Array<{ field: string; operator: string; value: string | number | boolean }>; any?: Array<{ field: string; operator: string; value: string | number | boolean }> };
  execution?: { group_by?: string; group_order?: 'asc' | 'desc'; sort_by?: string; sort_order?: 'asc' | 'desc'; group?: { id: string; title: string; order: string }; sort?: { id: string; title: string; order: string }; columns?: Array<{ id: string; title: string }> };
  created_at?: string;
  updated_at?: string;
}

interface ZendeskViewsResponse {
  views: ZendeskApiView[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiViewCount {
  view_id: number;
  url?: string;
  value: number;
  pretty?: string;
  fresh?: boolean;
}

interface ZendeskViewExecuteResponse {
  rows: Array<{ ticket: ZendeskApiTicket; [key: string]: unknown }>;
  columns: Array<{ id: string; title: string }>;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiMacro {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  description?: string;
  actions: Array<{ field: string; value: string | string[] | number | boolean }>;
  restriction?: { type: 'User' | 'Group'; id?: number; ids?: number[] };
  created_at?: string;
  updated_at?: string;
}

interface ZendeskMacrosResponse {
  macros: ZendeskApiMacro[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiTrigger {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  description?: string;
  conditions: { all?: Array<{ field: string; operator: string; value: string | number | boolean }>; any?: Array<{ field: string; operator: string; value: string | number | boolean }> };
  actions: Array<{ field: string; value: string | string[] | number | boolean }>;
  category_id?: string;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskTriggersResponse {
  triggers: ZendeskApiTrigger[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiAutomation {
  id: number;
  url?: string;
  title: string;
  active: boolean;
  position?: number;
  conditions: { all?: Array<{ field: string; operator: string; value: string | number | boolean }>; any?: Array<{ field: string; operator: string; value: string | number | boolean }> };
  actions: Array<{ field: string; value: string | string[] | number | boolean }>;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskAutomationsResponse {
  automations: ZendeskApiAutomation[];
  count?: number;
  next_page?: string;
  previous_page?: string;
}

interface ZendeskSearchResponse {
  results: Array<Ticket | User | Organization | Group>;
  count: number;
  next_page?: string;
  previous_page?: string;
  facets?: string;
}

interface ZendeskApiSatisfactionRating {
  id?: number;
  url?: string;
  assignee_id?: number;
  group_id?: number;
  requester_id?: number;
  ticket_id?: number;
  score: 'offered' | 'unoffered' | 'good' | 'bad';
  comment?: string;
  reason?: string;
  reason_code?: number;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskSatisfactionRatingsResponse {
  satisfaction_ratings: ZendeskApiSatisfactionRating[];
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiTag {
  name: string;
  count?: number;
}

interface ZendeskApiTicketField {
  id: number;
  url?: string;
  type: 'text' | 'textarea' | 'checkbox' | 'date' | 'integer' | 'decimal' | 'regexp' | 'partialcreditcard' | 'multiselect' | 'tagger' | 'lookup';
  title: string;
  raw_title?: string;
  description?: string;
  raw_description?: string;
  position?: number;
  active?: boolean;
  required?: boolean;
  collapsed_for_agents?: boolean;
  regexp_for_validation?: string;
  title_in_portal?: string;
  raw_title_in_portal?: string;
  visible_in_portal?: boolean;
  editable_in_portal?: boolean;
  required_in_portal?: boolean;
  tag?: string;
  custom_field_options?: Array<{ id?: number; name: string; raw_name?: string; value: string; default?: boolean }>;
  system_field_options?: Array<{ id?: number; name: string; raw_name?: string; value: string; default?: boolean }>;
  removable?: boolean;
  agent_description?: string;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskTicketFieldsResponse {
  ticket_fields: ZendeskApiTicketField[];
  next_page?: string;
}

interface ZendeskApiSuspendedTicket {
  id: number;
  url?: string;
  author: { id?: number; name: string; email: string };
  subject?: string;
  content?: string;
  cause: string;
  cause_id: number;
  message_id?: string;
  ticket_id?: number;
  recipient?: string;
  created_at: string;
  updated_at: string;
  via?: Via;
  brand_id?: number;
}

interface ZendeskSuspendedTicketsResponse {
  suspended_tickets: ZendeskApiSuspendedTicket[];
  next_page?: string;
  previous_page?: string;
}

interface ZendeskApiBrand {
  id: number;
  url?: string;
  name: string;
  brand_url?: string;
  subdomain: string;
  host_mapping?: string;
  has_help_center?: boolean;
  help_center_state?: 'enabled' | 'disabled' | 'restricted';
  active?: boolean;
  default?: boolean;
  is_deleted?: boolean;
  logo?: { id: number; file_name: string; content_url: string; content_type: string; size: number };
  ticket_form_ids?: number[];
  signature_template?: string;
  created_at?: string;
  updated_at?: string;
}

interface ZendeskBrandsResponse {
  brands: ZendeskApiBrand[];
  next_page?: string;
}

interface ZendeskApiJobStatus {
  id: string;
  url?: string;
  total?: number;
  progress?: number;
  status: 'queued' | 'working' | 'failed' | 'completed' | 'killed';
  message?: string;
  results?: Array<{ id?: number; index?: number; action?: string; status?: string; success?: boolean; error?: string }>;
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Zendesk client instance with tenant-specific credentials.
 */
export function createZendeskClient(credentials: TenantCredentials): ZendeskClient {
  return new ZendeskClientImpl(credentials);
}
