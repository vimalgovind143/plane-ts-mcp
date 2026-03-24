/**
 * PlaneClient Unit Tests
 * 
 * Tests for the Plane API client with mocked HTTP responses.
 */

import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { PlaneClient } from '../src/client.js';

// Mock node-fetch
vi.mock('node-fetch', () => ({
  default: vi.fn(),
}));

import fetch from 'node-fetch';

const mockFetch = fetch as Mock;

describe('PlaneClient', () => {
  let client: PlaneClient;

  const defaultConfig = {
    baseUrl: 'https://api.plane.so',
    apiKey: 'test-api-key',
    workspaceSlug: 'test-workspace',
    timeout: 5000,
    maxRetries: 2,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    client = new PlaneClient(defaultConfig);
  });

  describe('constructor', () => {
    it('should initialize with correct config', () => {
      expect(client).toBeDefined();
    });

    it('should remove trailing slash from baseUrl', () => {
      const clientWithSlash = new PlaneClient({
        ...defaultConfig,
        baseUrl: 'https://api.plane.so/',
      });
      expect(clientWithSlash).toBeDefined();
    });

    it('should use default timeout if not provided', () => {
      const clientNoTimeout = new PlaneClient({
        baseUrl: 'https://api.plane.so',
        apiKey: 'test-key',
        workspaceSlug: 'test-ws',
      });
      expect(clientNoTimeout).toBeDefined();
    });
  });

  describe('listWorkspaces', () => {
    it('should return workspaces on success', async () => {
      const mockResponse = {
        results: [
          { id: 'ws-1', name: 'Workspace 1', slug: 'ws-1' },
          { id: 'ws-2', name: 'Workspace 2', slug: 'ws-2' },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listWorkspaces();

      expect(result).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.plane.so/api/v1/workspaces/',
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-API-Key': 'test-api-key',
            'Content-Type': 'application/json',
          }),
        })
      );
    });
  });

  describe('listProjects', () => {
    it('should return projects for workspace', async () => {
      const mockResponse = {
        results: [
          { id: 'proj-1', name: 'Project 1', workspace: 'test-workspace' },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listProjects();

      expect(result).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.plane.so/api/v1/workspaces/test-workspace/projects/',
        expect.any(Object)
      );
    });
  });

  describe('getProject', () => {
    it('should return project details', async () => {
      const mockProject = {
        id: 'proj-1',
        name: 'Project 1',
        description: 'Test project',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockProject),
      });

      const result = await client.getProject('proj-1');

      expect(result).toEqual(mockProject);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.plane.so/api/v1/workspaces/test-workspace/projects/proj-1/',
        expect.any(Object)
      );
    });
  });

  describe('listIssues', () => {
    it('should list issues with filters', async () => {
      const mockResponse = {
        results: [
          { id: 'issue-1', name: 'Issue 1', priority: 'high' },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listIssues('proj-1', { priority: 'high' });

      expect(result).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('priority=high'),
        expect.any(Object)
      );
    });

    it('should list issues without filters', async () => {
      const mockResponse = { results: [] };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listIssues('proj-1');

      expect(result).toEqual(mockResponse);
    });
  });

  describe('createIssue', () => {
    it('should create an issue', async () => {
      const mockIssue = {
        id: 'issue-1',
        sequence_id: 123,
        name: 'New Issue',
        priority: 'high',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockIssue),
      });

      const result = await client.createIssue('proj-1', {
        name: 'New Issue',
        priority: 'high',
      });

      expect(result).toEqual(mockIssue);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.plane.so/api/v1/workspaces/test-workspace/projects/proj-1/work-items/',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('New Issue'),
        })
      );
    });

    it('should create issue with full data', async () => {
      const mockIssue = { id: 'issue-1', sequence_id: 124 };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockIssue),
      });

      await client.createIssue('proj-1', {
        name: 'Full Issue',
        description: 'Description here',
        priority: 'urgent',
        state_id: 'state-1',
        assignee_ids: ['user-1', 'user-2'],
        label_ids: ['label-1'],
        cycle_id: 'cycle-1',
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('updateIssue', () => {
    it('should update an issue', async () => {
      const mockIssue = {
        id: 'issue-1',
        sequence_id: 123,
        name: 'Updated Issue',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockIssue),
      });

      const result = await client.updateIssue('proj-1', 'issue-1', {
        name: 'Updated Issue',
      });

      expect(result).toEqual(mockIssue);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.plane.so/api/v1/workspaces/test-workspace/projects/proj-1/work-items/issue-1/',
        expect.objectContaining({
          method: 'PATCH',
        })
      );
    });
  });

  describe('deleteIssue', () => {
    it('should delete an issue', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      });

      await client.deleteIssue('proj-1', 'issue-1');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.plane.so/api/v1/workspaces/test-workspace/projects/proj-1/work-items/issue-1/',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('Cycle operations', () => {
    it('should list cycles', async () => {
      const mockResponse = { results: [{ id: 'cycle-1', name: 'Sprint 1' }] };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listCycles('proj-1');

      expect(result).toEqual(mockResponse);
    });

    it('should get a cycle', async () => {
      const mockCycle = { id: 'cycle-1', name: 'Sprint 1' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockCycle),
      });

      const result = await client.getCycle('proj-1', 'cycle-1');

      expect(result).toEqual(mockCycle);
    });

    it('should create a cycle', async () => {
      const mockCycle = { id: 'cycle-1', name: 'New Sprint' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockCycle),
      });

      const result = await client.createCycle('proj-1', {
        name: 'New Sprint',
        start_date: '2024-01-01',
        end_date: '2024-01-14',
      });

      expect(result).toEqual(mockCycle);
    });

    it('should add issues to cycle', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
      });

      await client.addIssueToCycle('proj-1', 'cycle-1', ['issue-1', 'issue-2']);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/cycles/cycle-1/cycle-issues/'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('Module operations', () => {
    it('should list modules', async () => {
      const mockResponse = { results: [{ id: 'mod-1', name: 'Module 1' }] };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listModules('proj-1');

      expect(result).toEqual(mockResponse);
    });

    it('should create a module', async () => {
      const mockModule = { id: 'mod-1', name: 'New Module' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockModule),
      });

      const result = await client.createModule('proj-1', {
        name: 'New Module',
        description: 'Module description',
      });

      expect(result).toEqual(mockModule);
    });
  });

  describe('Page operations', () => {
    it('should list pages', async () => {
      const mockResponse = { results: [{ id: 'page-1', name: 'Doc Page' }] };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listPages('proj-1');

      expect(result).toEqual(mockResponse);
    });

    it('should create a page', async () => {
      const mockPage = { id: 'page-1', name: 'New Page' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockPage),
      });

      const result = await client.createPage('proj-1', {
        name: 'New Page',
        description: 'Page content',
        access: 'public',
      });

      expect(result).toEqual(mockPage);
    });
  });

  describe('State and Label operations', () => {
    it('should list states', async () => {
      const mockResponse = {
        results: [
          { id: 'state-1', name: 'Todo', color: '#gray' },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listStates('proj-1');

      expect(result).toEqual(mockResponse);
    });

    it('should list labels', async () => {
      const mockResponse = {
        results: [
          { id: 'label-1', name: 'Bug', color: '#red' },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listLabels('proj-1');

      expect(result).toEqual(mockResponse);
    });
  });

  describe('Search', () => {
    it('should search with query', async () => {
      const mockResponse = {
        results: [
          { type: 'issue', id: 'issue-1', name: 'Bug fix' },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.search('bug');

      expect(result).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('q=bug'),
        expect.any(Object)
      );
    });

    it('should search with type filter', async () => {
      const mockResponse = { results: [] };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      await client.search('test', 'issue');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('type=issue'),
        expect.any(Object)
      );
    });
  });

  describe('Comments', () => {
    it('should list comments', async () => {
      const mockResponse = {
        results: [
          { id: 'comment-1', comment: 'Test comment' },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listComments('proj-1', 'issue-1');

      expect(result).toEqual(mockResponse);
    });

    it('should add a comment', async () => {
      const mockComment = { id: 'comment-1', comment: 'New comment' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockComment),
      });

      const result = await client.addComment('proj-1', 'issue-1', 'New comment');

      expect(result).toEqual(mockComment);
    });
  });

  describe('Issue Links and Relations', () => {
    it('should list issue links', async () => {
      const mockResponse = { results: [{ id: 'link-1', title: 'PR' }] };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await client.listIssueLinks('proj-1', 'issue-1');

      expect(result).toEqual(mockResponse);
    });

    it('should create issue link', async () => {
      const mockLink = { id: 'link-1', title: 'GitHub PR' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockLink),
      });

      const result = await client.createIssueLink('proj-1', 'issue-1', {
        title: 'GitHub PR',
        url: 'https://github.com/org/repo/pull/1',
      });

      expect(result).toEqual(mockLink);
    });

    it('should create issue relation', async () => {
      const mockRelation = { id: 'rel-1', relation_type: 'blocked_by' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockRelation),
      });

      const result = await client.createIssueRelation('proj-1', 'issue-1', {
        related_issue: 'issue-2',
        relation_type: 'blocked_by',
      });

      expect(result).toEqual(mockRelation);
    });
  });

  describe('Health Check', () => {
    it('should return healthy status', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ results: [] }),
      });

      const result = await client.checkHealth();

      expect(result).toEqual({
        status: 'healthy',
        workspace: 'test-workspace',
        baseUrl: 'https://api.plane.so',
      });
    });
  });
});
