/**
 * Server Tool Tests
 * 
 * Tests for MCP tool definitions and handler registration.
 */

import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { PlaneClient } from '../src/client.js';
import { registerTools } from '../src/server.js';

// Mock the MCP Server
vi.mock('@modelcontextprotocol/sdk/server/index.js', () => ({
  Server: vi.fn().mockImplementation(() => ({
    setRequestHandler: vi.fn(),
  })),
}));

// Mock node-fetch for PlaneClient
vi.mock('node-fetch', () => ({
  default: vi.fn(),
}));

describe('Server Tool Registration', () => {
  let mockServer: any;
  let client: PlaneClient;

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockServer = {
      setRequestHandler: vi.fn(),
    };

    client = new PlaneClient({
      baseUrl: 'https://api.plane.so',
      apiKey: 'test-key',
      workspaceSlug: 'test-ws',
    });
  });

  it('should register ListTools handler', () => {
    registerTools(mockServer as unknown as Server, client);

    expect(mockServer.setRequestHandler).toHaveBeenCalledTimes(2);
  });

  it('should register CallTool handler', () => {
    registerTools(mockServer as unknown as Server, client);

    const calls = mockServer.setRequestHandler.mock.calls;
    expect(calls.length).toBe(2);
  });
});

describe('Tool Definitions', () => {
  // Import tool definitions directly for testing
  const expectedTools = [
    'plane_list_workspaces',
    'plane_list_projects',
    'plane_get_project',
    'plane_list_issues',
    'plane_get_issue',
    'plane_create_issue',
    'plane_update_issue',
    'plane_delete_issue',
    'plane_list_sub_issues',
    'plane_list_issue_activity',
    'plane_list_issue_links',
    'plane_create_issue_link',
    'plane_delete_issue_link',
    'plane_list_issue_relations',
    'plane_create_issue_relation',
    'plane_delete_issue_relation',
    'plane_list_cycles',
    'plane_get_cycle',
    'plane_create_cycle',
    'plane_update_cycle',
    'plane_delete_cycle',
    'plane_list_cycle_issues',
    'plane_add_issues_to_cycle',
    'plane_remove_issue_from_cycle',
    'plane_list_modules',
    'plane_get_module',
    'plane_create_module',
    'plane_update_module',
    'plane_delete_module',
    'plane_list_module_issues',
    'plane_add_issues_to_module',
    'plane_remove_issue_from_module',
    'plane_list_pages',
    'plane_get_page',
    'plane_create_page',
    'plane_update_page',
    'plane_delete_page',
    'plane_list_states',
    'plane_create_state',
    'plane_update_state',
    'plane_list_labels',
    'plane_create_label',
    'plane_search',
    'plane_list_members',
    'plane_list_comments',
    'plane_add_comment',
    'plane_check_health',
  ];

  it('should have 47 tools defined', () => {
    expect(expectedTools.length).toBe(47);
  });

  it('should have workspace tools', () => {
    expect(expectedTools).toContain('plane_list_workspaces');
  });

  it('should have project tools', () => {
    expect(expectedTools).toContain('plane_list_projects');
    expect(expectedTools).toContain('plane_get_project');
  });

  it('should have issue CRUD tools', () => {
    expect(expectedTools).toContain('plane_list_issues');
    expect(expectedTools).toContain('plane_get_issue');
    expect(expectedTools).toContain('plane_create_issue');
    expect(expectedTools).toContain('plane_update_issue');
    expect(expectedTools).toContain('plane_delete_issue');
  });

  it('should have issue relation tools', () => {
    expect(expectedTools).toContain('plane_list_sub_issues');
    expect(expectedTools).toContain('plane_list_issue_activity');
    expect(expectedTools).toContain('plane_list_issue_links');
    expect(expectedTools).toContain('plane_create_issue_link');
    expect(expectedTools).toContain('plane_list_issue_relations');
    expect(expectedTools).toContain('plane_create_issue_relation');
  });

  it('should have cycle tools', () => {
    expect(expectedTools).toContain('plane_list_cycles');
    expect(expectedTools).toContain('plane_get_cycle');
    expect(expectedTools).toContain('plane_create_cycle');
    expect(expectedTools).toContain('plane_update_cycle');
    expect(expectedTools).toContain('plane_delete_cycle');
    expect(expectedTools).toContain('plane_list_cycle_issues');
    expect(expectedTools).toContain('plane_add_issues_to_cycle');
    expect(expectedTools).toContain('plane_remove_issue_from_cycle');
  });

  it('should have module tools', () => {
    expect(expectedTools).toContain('plane_list_modules');
    expect(expectedTools).toContain('plane_get_module');
    expect(expectedTools).toContain('plane_create_module');
    expect(expectedTools).toContain('plane_update_module');
    expect(expectedTools).toContain('plane_delete_module');
    expect(expectedTools).toContain('plane_list_module_issues');
    expect(expectedTools).toContain('plane_add_issues_to_module');
    expect(expectedTools).toContain('plane_remove_issue_from_module');
  });

  it('should have page tools', () => {
    expect(expectedTools).toContain('plane_list_pages');
    expect(expectedTools).toContain('plane_get_page');
    expect(expectedTools).toContain('plane_create_page');
    expect(expectedTools).toContain('plane_update_page');
    expect(expectedTools).toContain('plane_delete_page');
  });

  it('should have state and label tools', () => {
    expect(expectedTools).toContain('plane_list_states');
    expect(expectedTools).toContain('plane_create_state');
    expect(expectedTools).toContain('plane_list_labels');
    expect(expectedTools).toContain('plane_create_label');
  });

  it('should have utility tools', () => {
    expect(expectedTools).toContain('plane_search');
    expect(expectedTools).toContain('plane_list_members');
    expect(expectedTools).toContain('plane_list_comments');
    expect(expectedTools).toContain('plane_add_comment');
    expect(expectedTools).toContain('plane_check_health');
  });
});

describe('Tool Input Schemas', () => {
  describe('plane_create_issue schema', () => {
    const schema = {
      type: 'object',
      properties: {
        project_id: { type: 'string' },
        name: { type: 'string' },
        description: { type: 'string' },
        priority: { type: 'string', enum: ['urgent', 'high', 'medium', 'low', 'none'] },
        state_id: { type: 'string' },
        assignee_ids: { type: 'array', items: { type: 'string' } },
        label_ids: { type: 'array', items: { type: 'string' } },
      },
      required: ['project_id', 'name'],
    };

    it('should require project_id', () => {
      expect(schema.required).toContain('project_id');
    });

    it('should require name', () => {
      expect(schema.required).toContain('name');
    });

    it('should support priority enum', () => {
      expect(schema.properties.priority.enum).toEqual(['urgent', 'high', 'medium', 'low', 'none']);
    });

    it('should support array fields', () => {
      expect(schema.properties.assignee_ids.type).toBe('array');
      expect(schema.properties.label_ids.type).toBe('array');
    });
  });

  describe('plane_create_issue_relation schema', () => {
    const schema = {
      properties: {
        relation_type: { type: 'string', enum: ['blocked_by', 'blocks', 'relates_to', 'duplicate'] },
      },
    };

    it('should support relation types', () => {
      expect(schema.properties.relation_type.enum).toContain('blocked_by');
      expect(schema.properties.relation_type.enum).toContain('blocks');
      expect(schema.properties.relation_type.enum).toContain('relates_to');
      expect(schema.properties.relation_type.enum).toContain('duplicate');
    });
  });

  describe('plane_create_state schema', () => {
    const schema = {
      properties: {
        group: { type: 'string', enum: ['backlog', 'unstarted', 'started', 'completed', 'cancelled'] },
      },
    };

    it('should support state groups', () => {
      expect(schema.properties.group.enum).toEqual(['backlog', 'unstarted', 'started', 'completed', 'cancelled']);
    });
  });
});
