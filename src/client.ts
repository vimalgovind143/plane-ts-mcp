// Plane API Client

import fetch from "node-fetch";
import https from "https";
import { logger } from "./utils/logger.js";
import {
  PlaneAPIError,
  AuthenticationError,
  RateLimitError,
  NotFoundError
} from "./utils/errors.js";
import type {
  PaginatedResponse,
  CreateIssueData,
  UpdateIssueData,
  CreateCycleData,
  UpdateCycleData,
  CreateModuleData,
  UpdateModuleData,
  CreatePageData,
  UpdatePageData,
  CreateLabelData,
  CreateStateData,
  CreateIssueLinkData,
  CreateIssueRelationData
} from "./types/plane.js";

export interface PlaneClientConfig {
  baseUrl: string;
  apiKey: string;
  workspaceSlug: string;
  timeout?: number;
  maxRetries?: number;
  rejectUnauthorized?: boolean; // For self-hosted with self-signed certs
}

export class PlaneClient {
  private baseUrl: string;
  private apiKey: string;
  private workspaceSlug: string;
  private timeout: number;
  private maxRetries: number;
  private httpsAgent?: https.Agent;

  constructor(config: PlaneClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.apiKey = config.apiKey;
    this.workspaceSlug = config.workspaceSlug;
    this.timeout = config.timeout || 30000;
    this.maxRetries = config.maxRetries || 3;

    // Create HTTPS agent for self-hosted instances with self-signed certs
    if (config.rejectUnauthorized === false) {
      this.httpsAgent = new https.Agent({
        rejectUnauthorized: false
      });
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}/api/v1${endpoint}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const fetchOptions: any = {
          ...options,
          headers: {
            "X-API-Key": this.apiKey,
            "Content-Type": "application/json",
            ...options.headers,
          },
          signal: controller.signal,
        };

        // Add HTTPS agent for self-signed certs
        if (this.httpsAgent) {
          fetchOptions.agent = this.httpsAgent;
        }

        const response = await fetch(url, fetchOptions);

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorBody = await response.text();

          if (response.status === 401) {
            throw new AuthenticationError("Invalid API key or unauthorized access");
          }

          if (response.status === 404) {
            throw new NotFoundError("Resource", endpoint);
          }

          if (response.status === 429) {
            const retryAfter = response.headers.get("Retry-After");
            throw new RateLimitError(
              "Rate limit exceeded",
              retryAfter ? parseInt(retryAfter) : undefined
            );
          }

          throw new PlaneAPIError(
            `Plane API Error: ${response.status}`,
            response.status,
            errorBody
          );
        }

        if (response.status === 204) {
          return {} as T;
        }

        return await response.json() as Promise<T>;

      } catch (error) {
        lastError = error as Error;

        if (error instanceof RateLimitError && error.retryAfter) {
          logger.warn(`Rate limited, waiting ${error.retryAfter}ms`);
          await this.sleep(error.retryAfter);
          continue;
        }

        if (error instanceof AuthenticationError || error instanceof NotFoundError) {
          throw error;
        }

        if (attempt < this.maxRetries - 1) {
          const delay = Math.pow(2, attempt) * 1000;
          logger.warn(`Request failed, retrying in ${delay}ms: ${error}`);
          await this.sleep(delay);
        }
      }
    }

    throw lastError || new Error("Request failed after all retries");
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Workspace methods
  async listWorkspaces(): Promise<PaginatedResponse<any>> {
    return this.request("/workspaces/");
  }

  // Project methods
  async listProjects(): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/`);
  }

  async getProject(projectId: string): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/`);
  }

  // Issue methods
  async listIssues(projectId: string, filters: Record<string, string> = {}): Promise<PaginatedResponse<any>> {
    const params = new URLSearchParams(filters);
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/?${params}`);
  }

  async getIssue(projectId: string, issueId: string): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/`);
  }

  async createIssue(projectId: string, issue: CreateIssueData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/`, {
      method: "POST",
      body: JSON.stringify(issue),
    });
  }

  async updateIssue(projectId: string, issueId: string, updates: UpdateIssueData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  }

  async deleteIssue(projectId: string, issueId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/`, { method: "DELETE" });
  }

  // Cycle methods
  async listCycles(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/`);
  }

  // Module methods
  async listModules(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/`);
  }

  // Page methods
  async listPages(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/pages/`);
  }

  // Search methods
  async search(query: string, type?: string): Promise<PaginatedResponse<any>> {
    const params = new URLSearchParams({ q: query });
    if (type) params.append("type", type);
    return this.request(`/workspaces/${this.workspaceSlug}/search/?${params}`);
  }

  // Member methods
  async listMembers(): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/members/`);
  }

  // Comment methods
  async listComments(projectId: string, issueId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/comments/`);
  }

  async addComment(projectId: string, issueId: string, comment: string): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/comments/`, {
      method: "POST",
      body: JSON.stringify({ comment }),
    });
  }

  // ============================================
  // Cycle CRUD methods
  // ============================================

  async getCycle(projectId: string, cycleId: string): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/${cycleId}/`);
  }

  async createCycle(projectId: string, cycle: CreateCycleData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/`, {
      method: "POST",
      body: JSON.stringify(cycle),
    });
  }

  async updateCycle(projectId: string, cycleId: string, updates: UpdateCycleData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/${cycleId}/`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  }

  async deleteCycle(projectId: string, cycleId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/${cycleId}/`, { method: "DELETE" });
  }

  // ============================================
  // Module CRUD methods
  // ============================================

  async getModule(projectId: string, moduleId: string): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/${moduleId}/`);
  }

  async createModule(projectId: string, module: CreateModuleData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/`, {
      method: "POST",
      body: JSON.stringify(module),
    });
  }

  async updateModule(projectId: string, moduleId: string, updates: UpdateModuleData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/${moduleId}/`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  }

  async deleteModule(projectId: string, moduleId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/${moduleId}/`, { method: "DELETE" });
  }

  // ============================================
  // Page CRUD methods
  // ============================================

  async getPage(projectId: string, pageId: string): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/pages/${pageId}/`);
  }

  async createPage(projectId: string, page: CreatePageData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/pages/`, {
      method: "POST",
      body: JSON.stringify(page),
    });
  }

  async updatePage(projectId: string, pageId: string, updates: UpdatePageData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/pages/${pageId}/`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  }

  async deletePage(projectId: string, pageId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/pages/${pageId}/`, { method: "DELETE" });
  }

  // ============================================
  // State methods
  // ============================================

  async listStates(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/states/`);
  }

  async createState(projectId: string, state: CreateStateData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/states/`, {
      method: "POST",
      body: JSON.stringify(state),
    });
  }

  async updateState(projectId: string, stateId: string, updates: Partial<CreateStateData>): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/states/${stateId}/`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  }

  async deleteState(projectId: string, stateId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/states/${stateId}/`, { method: "DELETE" });
  }

  // ============================================
  // Label methods
  // ============================================

  async listLabels(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/labels/`);
  }

  async createLabel(projectId: string, label: CreateLabelData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/labels/`, {
      method: "POST",
      body: JSON.stringify(label),
    });
  }

  async updateLabel(projectId: string, labelId: string, updates: Partial<CreateLabelData>): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/labels/${labelId}/`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  }

  async deleteLabel(projectId: string, labelId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/labels/${labelId}/`, { method: "DELETE" });
  }

  // ============================================
  // Issue-Cycle assignment methods
  // ============================================

  async listCycleIssues(projectId: string, cycleId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/${cycleId}/cycle-issues/`);
  }

  async addIssueToCycle(projectId: string, cycleId: string, issueIds: string[]): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/${cycleId}/cycle-issues/`, {
      method: "POST",
      body: JSON.stringify({ issues: issueIds }),
    });
  }

  async removeIssueFromCycle(projectId: string, cycleId: string, issueId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/${cycleId}/cycle-issues/${issueId}/`, {
      method: "DELETE"
    });
  }

  // ============================================
  // Issue-Module assignment methods
  // ============================================

  async listModuleIssues(projectId: string, moduleId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/${moduleId}/module-issues/`);
  }

  async addIssueToModule(projectId: string, moduleId: string, issueIds: string[]): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/${moduleId}/module-issues/`, {
      method: "POST",
      body: JSON.stringify({ issues: issueIds }),
    });
  }

  async removeIssueFromModule(projectId: string, moduleId: string, issueId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/${moduleId}/module-issues/${issueId}/`, {
      method: "DELETE"
    });
  }

  // ============================================
  // Issue Activity (history) methods
  // ============================================

  async listIssueActivity(projectId: string, issueId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/activities/`);
  }

  // ============================================
  // Issue Link methods
  // ============================================

  async listIssueLinks(projectId: string, issueId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/links/`);
  }

  async createIssueLink(projectId: string, issueId: string, link: CreateIssueLinkData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/links/`, {
      method: "POST",
      body: JSON.stringify(link),
    });
  }

  async deleteIssueLink(projectId: string, issueId: string, linkId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/links/${linkId}/`, {
      method: "DELETE"
    });
  }

  // ============================================
  // Issue Relation methods
  // ============================================

  async listIssueRelations(projectId: string, issueId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/relations/`);
  }

  async createIssueRelation(projectId: string, issueId: string, relation: CreateIssueRelationData): Promise<any> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/relations/`, {
      method: "POST",
      body: JSON.stringify(relation),
    });
  }

  async deleteIssueRelation(projectId: string, issueId: string, relationId: string): Promise<void> {
    await this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/relations/${relationId}/`, {
      method: "DELETE"
    });
  }

  // ============================================
  // Sub-issue methods
  // ============================================

  async listSubIssues(projectId: string, issueId: string): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/sub-issues/`);
  }

  // ============================================
  // Health check method (for self-hosted)
  // ============================================

  async checkHealth(): Promise<{ status: string; workspace: string; baseUrl: string }> {
    try {
      const workspaces = await this.listWorkspaces();
      return {
        status: "healthy",
        workspace: this.workspaceSlug,
        baseUrl: this.baseUrl,
      };
    } catch (error) {
      throw error;
    }
  }
}
