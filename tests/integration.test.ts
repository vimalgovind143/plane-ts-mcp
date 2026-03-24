/**
 * Integration Tests
 * 
 * Tests for end-to-end tool execution with mocked API responses.
 */

import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';

// Mock node-fetch before importing anything else
vi.mock('node-fetch', () => ({
  default: vi.fn(),
}));

import fetch from 'node-fetch';
import { PlaneClient } from '../src/client.js';

const mockFetch = fetch as Mock;

describe('Integration Tests', () => {
  let client: PlaneClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new PlaneClient({
      baseUrl: 'https://api.plane.so',
      apiKey: 'test-key',
      workspaceSlug: 'test-ws',
    });
  });

  describe('Issue Workflow', () => {
    it('should complete full issue lifecycle', async () => {
      // 1. Create issue
      const createdIssue = {
        id: 'issue-1',
        sequence_id: 100,
        name: 'Test Issue',
        priority: 'high',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(createdIssue),
      });

      const created = await client.createIssue('proj-1', {
        name: 'Test Issue',
        priority: 'high',
      });

      expect(created.id).toBe('issue-1');

      // 2. Get issue
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(createdIssue),
      });

      const fetched = await client.getIssue('proj-1', 'issue-1');
      expect(fetched.name).toBe('Test Issue');

      // 3. Update issue
      const updatedIssue = { ...createdIssue, name: 'Updated Issue' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(updatedIssue),
      });

      const updated = await client.updateIssue('proj-1', 'issue-1', {
        name: 'Updated Issue',
      });

      expect(updated.name).toBe('Updated Issue');

      // 4. Delete issue
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      });

      await client.deleteIssue('proj-1', 'issue-1');

      expect(mockFetch).toHaveBeenCalledTimes(4);
    });

    it('should add issue to cycle', async () => {
      // List cycles
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [{ id: 'cycle-1', name: 'Sprint 1' }],
        }),
      });

      const cycles = await client.listCycles('proj-1');
      const cycleId = cycles.results[0].id;

      // Add issue to cycle
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
      });

      await client.addIssueToCycle('proj-1', cycleId, ['issue-1']);

      // Verify issue is in cycle
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [{ id: 'issue-1', name: 'Test Issue' }],
        }),
      });

      const cycleIssues = await client.listCycleIssues('proj-1', cycleId);
      expect(cycleIssues.results).toHaveLength(1);
    });
  });

  describe('Project Exploration', () => {
    it('should list and explore project', async () => {
      // List projects
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [
            { id: 'proj-1', name: 'Project 1' },
            { id: 'proj-2', name: 'Project 2' },
          ],
        }),
      });

      const projects = await client.listProjects();
      expect(projects.results).toHaveLength(2);

      // Get project details
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          id: 'proj-1',
          name: 'Project 1',
          description: 'Test project',
        }),
      });

      const project = await client.getProject('proj-1');
      expect(project.description).toBe('Test project');

      // List states
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [
            { id: 'state-1', name: 'Todo' },
            { id: 'state-2', name: 'Done' },
          ],
        }),
      });

      const states = await client.listStates('proj-1');
      expect(states.results).toHaveLength(2);

      // List labels
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [
            { id: 'label-1', name: 'Bug' },
            { id: 'label-2', name: 'Feature' },
          ],
        }),
      });

      const labels = await client.listLabels('proj-1');
      expect(labels.results).toHaveLength(2);
    });
  });

  describe('Search Functionality', () => {
    it('should search across resources', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [
            { type: 'issue', id: 'issue-1', name: 'Login bug' },
            { type: 'page', id: 'page-1', name: 'Login documentation' },
          ],
        }),
      });

      const results = await client.search('login');
      expect(results.results).toHaveLength(2);
      expect(results.results[0].type).toBe('issue');
      expect(results.results[1].type).toBe('page');
    });

    it('should filter search by type', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [
            { type: 'issue', id: 'issue-1', name: 'Login bug' },
          ],
        }),
      });

      const results = await client.search('login', 'issue');
      expect(results.results).toHaveLength(1);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('type=issue'),
        expect.any(Object)
      );
    });
  });

  describe('Issue Relations', () => {
    it('should create and list issue relations', async () => {
      // Create relation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve({
          id: 'rel-1',
          issue: 'issue-1',
          related_issue: 'issue-2',
          relation_type: 'blocked_by',
        }),
      });

      const relation = await client.createIssueRelation('proj-1', 'issue-1', {
        related_issue: 'issue-2',
        relation_type: 'blocked_by',
      });

      expect(relation.relation_type).toBe('blocked_by');

      // List relations
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [
            { id: 'rel-1', relation_type: 'blocked_by' },
          ],
        }),
      });

      const relations = await client.listIssueRelations('proj-1', 'issue-1');
      expect(relations.results).toHaveLength(1);
    });
  });

  describe('Module Management', () => {
    it('should manage modules and issues', async () => {
      // Create module
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve({
          id: 'mod-1',
          name: 'Authentication Module',
        }),
      });

      const module = await client.createModule('proj-1', {
        name: 'Authentication Module',
        description: 'All auth related issues',
      });

      expect(module.name).toBe('Authentication Module');

      // Add issues to module
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
      });

      await client.addIssueToModule('proj-1', 'mod-1', ['issue-1', 'issue-2']);

      // List module issues
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [
            { id: 'issue-1' },
            { id: 'issue-2' },
          ],
        }),
      });

      const moduleIssues = await client.listModuleIssues('proj-1', 'mod-1');
      expect(moduleIssues.results).toHaveLength(2);
    });
  });

  describe('Page Management', () => {
    it('should create and update pages', async () => {
      // Create page
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve({
          id: 'page-1',
          name: 'API Documentation',
          access: 'public',
        }),
      });

      const page = await client.createPage('proj-1', {
        name: 'API Documentation',
        description: '# API Reference\n\nThis is the API documentation.',
        access: 'public',
      });

      expect(page.name).toBe('API Documentation');

      // Update page
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          id: 'page-1',
          name: 'Updated API Documentation',
        }),
      });

      const updated = await client.updatePage('proj-1', 'page-1', {
        name: 'Updated API Documentation',
      });

      expect(updated.name).toBe('Updated API Documentation');
    });
  });

  describe('Health Check', () => {
    it('should verify connection health', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          results: [{ id: 'ws-1', name: 'My Workspace' }],
        }),
      });

      const health = await client.checkHealth();

      expect(health.status).toBe('healthy');
      expect(health.workspace).toBe('test-ws');
      expect(health.baseUrl).toBe('https://api.plane.so');
    });

    it('should report unhealthy on connection failure', async () => {
      // Mock all retry attempts to fail
      mockFetch.mockRejectedValue(new Error('Connection refused'));

      await expect(client.checkHealth()).rejects.toThrow();
    });
  });
});

describe('Pagination Tests', () => {
  let client: PlaneClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new PlaneClient({
      baseUrl: 'https://api.plane.so',
      apiKey: 'test-key',
      workspaceSlug: 'test-ws',
    });
  });

  it('should handle paginated responses', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({
        results: [{ id: 'issue-1' }, { id: 'issue-2' }],
        next_cursor: '20:1:0',
        prev_cursor: null,
        count: 2,
        total_pages: 5,
        total_results: 100,
      }),
    });

    const result = await client.listIssues('proj-1');

    expect(result.results).toHaveLength(2);
    expect(result.next_cursor).toBe('20:1:0');
    expect(result.total_results).toBe(100);
  });

  it('should pass cursor for next page', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({
        results: [{ id: 'issue-3' }],
        next_cursor: '20:2:0',
        prev_cursor: '20:0:1',
      }),
    });

    await client.listIssues('proj-1', { cursor: '20:1:0' });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('cursor=20%3A1%3A0'),
      expect.any(Object)
    );
  });
});
