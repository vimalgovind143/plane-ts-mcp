/**
 * MCP Server Tool Registration
 * 
 * This module registers all MCP tools with the server using the MCP SDK 1.x API.
 * Tools are organized by resource type (workspaces, projects, issues, etc.)
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { PlaneClient } from "./client.js";
import { logger } from "./utils/logger.js";

// Tool definitions with JSON Schema (not Zod)
const toolDefinitions: Tool[] = [
  // Workspace Tools
  {
    name: "plane_list_workspaces",
    description: "List all workspaces accessible to the authenticated user",
    inputSchema: { type: "object", properties: {}, required: [] },
  },

  // Project Tools
  {
    name: "plane_list_projects",
    description: "List all projects in the workspace",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "plane_get_project",
    description: "Get details of a specific project",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
      },
      required: ["project_id"],
    },
  },

  // Issue Tools
  {
    name: "plane_list_issues",
    description: "List issues in a project with optional filters",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        priority: { type: "string", enum: ["urgent", "high", "medium", "low", "none"], description: "Filter by priority" },
        state_id: { type: "string", description: "Filter by state ID" },
        assignee_id: { type: "string", description: "Filter by assignee ID" },
        label_ids: { type: "string", description: "Filter by label IDs (comma-separated)" },
        order_by: { type: "string", description: "Sort field (created_at, updated_at, priority)" },
        cursor: { type: "string", description: "Pagination cursor" },
        per_page: { type: "number", description: "Results per page (max 100)" },
      },
      required: ["project_id"],
    },
  },
  {
    name: "plane_get_issue",
    description: "Get details of a specific issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
      },
      required: ["project_id", "issue_id"],
    },
  },
  {
    name: "plane_create_issue",
    description: "Create a new issue in a project",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        name: { type: "string", description: "Issue title" },
        description: { type: "string", description: "Issue description (markdown)" },
        priority: { type: "string", enum: ["urgent", "high", "medium", "low", "none"], description: "Priority" },
        state_id: { type: "string", description: "Initial state ID" },
        assignee_ids: { type: "array", items: { type: "string" }, description: "Assignee user IDs" },
        label_ids: { type: "array", items: { type: "string" }, description: "Label IDs" },
        parent_id: { type: "string", description: "Parent issue ID (for sub-issues)" },
        cycle_id: { type: "string", description: "Cycle ID to add issue to" },
        start_date: { type: "string", description: "Start date (YYYY-MM-DD)" },
        target_date: { type: "string", description: "Target date (YYYY-MM-DD)" },
      },
      required: ["project_id", "name"],
    },
  },
  {
    name: "plane_update_issue",
    description: "Update an existing issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
        name: { type: "string", description: "New title" },
        description: { type: "string", description: "New description" },
        priority: { type: "string", enum: ["urgent", "high", "medium", "low", "none"], description: "New priority" },
        state_id: { type: "string", description: "New state ID" },
        assignee_ids: { type: "array", items: { type: "string" }, description: "New assignee IDs" },
        label_ids: { type: "array", items: { type: "string" }, description: "New label IDs" },
      },
      required: ["project_id", "issue_id"],
    },
  },
  {
    name: "plane_delete_issue",
    description: "Delete an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
      },
      required: ["project_id", "issue_id"],
    },
  },
  {
    name: "plane_list_sub_issues",
    description: "List all sub-issues of a parent issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Parent issue ID" },
      },
      required: ["project_id", "issue_id"],
    },
  },
  {
    name: "plane_list_issue_activity",
    description: "List activity/history for an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
      },
      required: ["project_id", "issue_id"],
    },
  },

  // Issue Links
  {
    name: "plane_list_issue_links",
    description: "List all external links attached to an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
      },
      required: ["project_id", "issue_id"],
    },
  },
  {
    name: "plane_create_issue_link",
    description: "Add an external link to an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
        title: { type: "string", description: "Link title" },
        url: { type: "string", description: "Link URL" },
      },
      required: ["project_id", "issue_id", "title", "url"],
    },
  },
  {
    name: "plane_delete_issue_link",
    description: "Remove an external link from an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
        link_id: { type: "string", description: "Link ID" },
      },
      required: ["project_id", "issue_id", "link_id"],
    },
  },

  // Issue Relations
  {
    name: "plane_list_issue_relations",
    description: "List all relations for an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
      },
      required: ["project_id", "issue_id"],
    },
  },
  {
    name: "plane_create_issue_relation",
    description: "Create a relation between two issues",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Source issue ID" },
        related_issue: { type: "string", description: "Related issue ID" },
        relation_type: { type: "string", enum: ["blocked_by", "blocks", "relates_to", "duplicate"], description: "Relation type" },
      },
      required: ["project_id", "issue_id", "related_issue", "relation_type"],
    },
  },

  // Cycle Tools
  {
    name: "plane_list_cycles",
    description: "List all cycles (sprints) in a project",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
      },
      required: ["project_id"],
    },
  },
  {
    name: "plane_get_cycle",
    description: "Get details of a specific cycle",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        cycle_id: { type: "string", description: "Cycle ID" },
      },
      required: ["project_id", "cycle_id"],
    },
  },
  {
    name: "plane_create_cycle",
    description: "Create a new cycle (sprint)",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        name: { type: "string", description: "Cycle name" },
        description: { type: "string", description: "Cycle description" },
        start_date: { type: "string", description: "Start date (YYYY-MM-DD)" },
        end_date: { type: "string", description: "End date (YYYY-MM-DD)" },
      },
      required: ["project_id", "name"],
    },
  },
  {
    name: "plane_update_cycle",
    description: "Update an existing cycle",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        cycle_id: { type: "string", description: "Cycle ID" },
        name: { type: "string", description: "New name" },
        description: { type: "string", description: "New description" },
        start_date: { type: "string", description: "New start date" },
        end_date: { type: "string", description: "New end date" },
      },
      required: ["project_id", "cycle_id"],
    },
  },
  {
    name: "plane_delete_cycle",
    description: "Delete a cycle",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        cycle_id: { type: "string", description: "Cycle ID" },
      },
      required: ["project_id", "cycle_id"],
    },
  },
  {
    name: "plane_list_cycle_issues",
    description: "List all issues in a cycle",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        cycle_id: { type: "string", description: "Cycle ID" },
      },
      required: ["project_id", "cycle_id"],
    },
  },
  {
    name: "plane_add_issues_to_cycle",
    description: "Add issues to a cycle",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        cycle_id: { type: "string", description: "Cycle ID" },
        issue_ids: { type: "array", items: { type: "string" }, description: "Issue IDs to add" },
      },
      required: ["project_id", "cycle_id", "issue_ids"],
    },
  },
  {
    name: "plane_remove_issue_from_cycle",
    description: "Remove an issue from a cycle",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        cycle_id: { type: "string", description: "Cycle ID" },
        issue_id: { type: "string", description: "Issue ID to remove" },
      },
      required: ["project_id", "cycle_id", "issue_id"],
    },
  },

  // Module Tools
  {
    name: "plane_list_modules",
    description: "List all modules (epics) in a project",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
      },
      required: ["project_id"],
    },
  },
  {
    name: "plane_get_module",
    description: "Get details of a specific module",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        module_id: { type: "string", description: "Module ID" },
      },
      required: ["project_id", "module_id"],
    },
  },
  {
    name: "plane_create_module",
    description: "Create a new module (epic)",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        name: { type: "string", description: "Module name" },
        description: { type: "string", description: "Module description" },
        start_date: { type: "string", description: "Start date (YYYY-MM-DD)" },
        target_date: { type: "string", description: "Target date (YYYY-MM-DD)" },
        lead_id: { type: "string", description: "Lead user ID" },
      },
      required: ["project_id", "name"],
    },
  },
  {
    name: "plane_update_module",
    description: "Update an existing module",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        module_id: { type: "string", description: "Module ID" },
        name: { type: "string", description: "New name" },
        description: { type: "string", description: "New description" },
        start_date: { type: "string", description: "New start date" },
        target_date: { type: "string", description: "New target date" },
      },
      required: ["project_id", "module_id"],
    },
  },
  {
    name: "plane_delete_module",
    description: "Delete a module",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        module_id: { type: "string", description: "Module ID" },
      },
      required: ["project_id", "module_id"],
    },
  },
  {
    name: "plane_list_module_issues",
    description: "List all issues in a module",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        module_id: { type: "string", description: "Module ID" },
      },
      required: ["project_id", "module_id"],
    },
  },
  {
    name: "plane_add_issues_to_module",
    description: "Add issues to a module",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        module_id: { type: "string", description: "Module ID" },
        issue_ids: { type: "array", items: { type: "string" }, description: "Issue IDs to add" },
      },
      required: ["project_id", "module_id", "issue_ids"],
    },
  },
  {
    name: "plane_remove_issue_from_module",
    description: "Remove an issue from a module",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        module_id: { type: "string", description: "Module ID" },
        issue_id: { type: "string", description: "Issue ID to remove" },
      },
      required: ["project_id", "module_id", "issue_id"],
    },
  },

  // Page Tools
  {
    name: "plane_list_pages",
    description: "List all documentation pages in a project",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
      },
      required: ["project_id"],
    },
  },
  {
    name: "plane_get_page",
    description: "Get details and content of a specific page",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        page_id: { type: "string", description: "Page ID" },
      },
      required: ["project_id", "page_id"],
    },
  },
  {
    name: "plane_create_page",
    description: "Create a new documentation page",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        name: { type: "string", description: "Page title" },
        description: { type: "string", description: "Page content (markdown)" },
        access: { type: "string", enum: ["public", "private"], description: "Access level" },
      },
      required: ["project_id", "name"],
    },
  },
  {
    name: "plane_update_page",
    description: "Update an existing page",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        page_id: { type: "string", description: "Page ID" },
        name: { type: "string", description: "New title" },
        description: { type: "string", description: "New content" },
        access: { type: "string", enum: ["public", "private"], description: "New access level" },
      },
      required: ["project_id", "page_id"],
    },
  },
  {
    name: "plane_delete_page",
    description: "Delete a page",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        page_id: { type: "string", description: "Page ID" },
      },
      required: ["project_id", "page_id"],
    },
  },

  // State Tools
  {
    name: "plane_list_states",
    description: "List all workflow states in a project",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
      },
      required: ["project_id"],
    },
  },
  {
    name: "plane_create_state",
    description: "Create a new workflow state",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        name: { type: "string", description: "State name" },
        color: { type: "string", description: "State color (hex)" },
        group: { type: "string", enum: ["backlog", "unstarted", "started", "completed", "cancelled"], description: "State group" },
        description: { type: "string", description: "State description" },
      },
      required: ["project_id", "name", "group"],
    },
  },

  // Label Tools
  {
    name: "plane_list_labels",
    description: "List all labels in a project",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
      },
      required: ["project_id"],
    },
  },
  {
    name: "plane_create_label",
    description: "Create a new label",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        name: { type: "string", description: "Label name" },
        color: { type: "string", description: "Label color (hex)" },
        description: { type: "string", description: "Label description" },
      },
      required: ["project_id", "name"],
    },
  },

  // Search Tool
  {
    name: "plane_search",
    description: "Search across all resources in the workspace",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query" },
        type: { type: "string", enum: ["issue", "page", "module", "cycle"], description: "Filter by resource type" },
      },
      required: ["query"],
    },
  },

  // Member Tools
  {
    name: "plane_list_members",
    description: "List all members in the workspace",
    inputSchema: { type: "object", properties: {}, required: [] },
  },

  // Comment Tools
  {
    name: "plane_list_comments",
    description: "List all comments on an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
      },
      required: ["project_id", "issue_id"],
    },
  },
  {
    name: "plane_add_comment",
    description: "Add a comment to an issue",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string", description: "Project ID" },
        issue_id: { type: "string", description: "Issue ID" },
        comment: { type: "string", description: "Comment text (markdown)" },
      },
      required: ["project_id", "issue_id", "comment"],
    },
  },

  // Health Check
  {
    name: "plane_check_health",
    description: "Check connectivity to the Plane instance",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
];

// Tool handler function
async function handleToolCall(client: PlaneClient, name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    // Workspace
    case "plane_list_workspaces":
      return JSON.stringify(await client.listWorkspaces(), null, 2);

    // Projects
    case "plane_list_projects":
      return JSON.stringify(await client.listProjects(), null, 2);
    case "plane_get_project":
      return JSON.stringify(await client.getProject(args.project_id as string), null, 2);

    // Issues
    case "plane_list_issues": {
      const filters: Record<string, string> = {};
      if (args.priority) filters.priority = args.priority as string;
      if (args.state_id) filters.state_id = args.state_id as string;
      if (args.assignee_id) filters.assignee_id = args.assignee_id as string;
      if (args.label_ids) filters.labels = args.label_ids as string;
      if (args.order_by) filters.order_by = args.order_by as string;
      if (args.cursor) filters.cursor = args.cursor as string;
      if (args.per_page) filters.per_page = String(args.per_page);
      return JSON.stringify(await client.listIssues(args.project_id as string, filters), null, 2);
    }
    case "plane_get_issue":
      return JSON.stringify(await client.getIssue(args.project_id as string, args.issue_id as string), null, 2);
    case "plane_create_issue": {
      const issue = await client.createIssue(args.project_id as string, {
        name: args.name as string,
        description: args.description as string,
        priority: args.priority as "urgent" | "high" | "medium" | "low" | "none",
        state_id: args.state_id as string,
        assignee_ids: args.assignee_ids as string[],
        label_ids: args.label_ids as string[],
        parent_id: args.parent_id as string,
        cycle_id: args.cycle_id as string,
        start_date: args.start_date as string,
        target_date: args.target_date as string,
      });
      return `Created issue #${issue.sequence_id}: ${issue.name}\nID: ${issue.id}`;
    }
    case "plane_update_issue": {
      const updates: Record<string, unknown> = {};
      if (args.name) updates.name = args.name;
      if (args.description) updates.description = args.description;
      if (args.priority) updates.priority = args.priority;
      if (args.state_id) updates.state_id = args.state_id;
      if (args.assignee_ids) updates.assignee_ids = args.assignee_ids;
      if (args.label_ids) updates.label_ids = args.label_ids;
      const issue = await client.updateIssue(args.project_id as string, args.issue_id as string, updates);
      return `Updated issue #${issue.sequence_id}: ${issue.name}`;
    }
    case "plane_delete_issue":
      await client.deleteIssue(args.project_id as string, args.issue_id as string);
      return `Issue ${args.issue_id} deleted successfully`;
    case "plane_list_sub_issues":
      return JSON.stringify(await client.listSubIssues(args.project_id as string, args.issue_id as string), null, 2);
    case "plane_list_issue_activity":
      return JSON.stringify(await client.listIssueActivity(args.project_id as string, args.issue_id as string), null, 2);

    // Issue Links
    case "plane_list_issue_links":
      return JSON.stringify(await client.listIssueLinks(args.project_id as string, args.issue_id as string), null, 2);
    case "plane_create_issue_link": {
      const link = await client.createIssueLink(args.project_id as string, args.issue_id as string, {
        title: args.title as string,
        url: args.url as string,
      });
      return `Link added: ${link.title}\nID: ${link.id}`;
    }
    case "plane_delete_issue_link":
      await client.deleteIssueLink(args.project_id as string, args.issue_id as string, args.link_id as string);
      return `Link ${args.link_id} deleted`;

    // Issue Relations
    case "plane_list_issue_relations":
      return JSON.stringify(await client.listIssueRelations(args.project_id as string, args.issue_id as string), null, 2);
    case "plane_create_issue_relation": {
      await client.createIssueRelation(args.project_id as string, args.issue_id as string, {
        related_issue: args.related_issue as string,
        relation_type: args.relation_type as "blocked_by" | "blocks" | "relates_to" | "duplicate",
      });
      return `Relation created: ${args.issue_id} ${args.relation_type} ${args.related_issue}`;
    }

    // Cycles
    case "plane_list_cycles":
      return JSON.stringify(await client.listCycles(args.project_id as string), null, 2);
    case "plane_get_cycle":
      return JSON.stringify(await client.getCycle(args.project_id as string, args.cycle_id as string), null, 2);
    case "plane_create_cycle": {
      const cycle = await client.createCycle(args.project_id as string, {
        name: args.name as string,
        description: args.description as string,
        start_date: args.start_date as string,
        end_date: args.end_date as string,
      });
      return `Created cycle: ${cycle.name}\nID: ${cycle.id}`;
    }
    case "plane_update_cycle": {
      const cycleUpdates: Record<string, unknown> = {};
      if (args.name) cycleUpdates.name = args.name;
      if (args.description) cycleUpdates.description = args.description;
      if (args.start_date) cycleUpdates.start_date = args.start_date;
      if (args.end_date) cycleUpdates.end_date = args.end_date;
      const cycle = await client.updateCycle(args.project_id as string, args.cycle_id as string, cycleUpdates);
      return `Updated cycle: ${cycle.name}`;
    }
    case "plane_delete_cycle":
      await client.deleteCycle(args.project_id as string, args.cycle_id as string);
      return `Cycle ${args.cycle_id} deleted`;
    case "plane_list_cycle_issues":
      return JSON.stringify(await client.listCycleIssues(args.project_id as string, args.cycle_id as string), null, 2);
    case "plane_add_issues_to_cycle":
      await client.addIssueToCycle(args.project_id as string, args.cycle_id as string, args.issue_ids as string[]);
      return `Added ${(args.issue_ids as string[]).length} issue(s) to cycle`;
    case "plane_remove_issue_from_cycle":
      await client.removeIssueFromCycle(args.project_id as string, args.cycle_id as string, args.issue_id as string);
      return `Removed issue ${args.issue_id} from cycle`;

    // Modules
    case "plane_list_modules":
      return JSON.stringify(await client.listModules(args.project_id as string), null, 2);
    case "plane_get_module":
      return JSON.stringify(await client.getModule(args.project_id as string, args.module_id as string), null, 2);
    case "plane_create_module": {
      const module = await client.createModule(args.project_id as string, {
        name: args.name as string,
        description: args.description as string,
        start_date: args.start_date as string,
        target_date: args.target_date as string,
        lead_id: args.lead_id as string,
      });
      return `Created module: ${module.name}\nID: ${module.id}`;
    }
    case "plane_update_module": {
      const moduleUpdates: Record<string, unknown> = {};
      if (args.name) moduleUpdates.name = args.name;
      if (args.description) moduleUpdates.description = args.description;
      if (args.start_date) moduleUpdates.start_date = args.start_date;
      if (args.target_date) moduleUpdates.target_date = args.target_date;
      const module = await client.updateModule(args.project_id as string, args.module_id as string, moduleUpdates);
      return `Updated module: ${module.name}`;
    }
    case "plane_delete_module":
      await client.deleteModule(args.project_id as string, args.module_id as string);
      return `Module ${args.module_id} deleted`;
    case "plane_list_module_issues":
      return JSON.stringify(await client.listModuleIssues(args.project_id as string, args.module_id as string), null, 2);
    case "plane_add_issues_to_module":
      await client.addIssueToModule(args.project_id as string, args.module_id as string, args.issue_ids as string[]);
      return `Added ${(args.issue_ids as string[]).length} issue(s) to module`;
    case "plane_remove_issue_from_module":
      await client.removeIssueFromModule(args.project_id as string, args.module_id as string, args.issue_id as string);
      return `Removed issue ${args.issue_id} from module`;

    // Pages
    case "plane_list_pages":
      return JSON.stringify(await client.listPages(args.project_id as string), null, 2);
    case "plane_get_page":
      return JSON.stringify(await client.getPage(args.project_id as string, args.page_id as string), null, 2);
    case "plane_create_page": {
      const page = await client.createPage(args.project_id as string, {
        name: args.name as string,
        description: args.description as string,
        access: args.access as "public" | "private",
      });
      return `Created page: ${page.name}\nID: ${page.id}`;
    }
    case "plane_update_page": {
      const pageUpdates: Record<string, unknown> = {};
      if (args.name) pageUpdates.name = args.name;
      if (args.description) pageUpdates.description = args.description;
      if (args.access) pageUpdates.access = args.access;
      const page = await client.updatePage(args.project_id as string, args.page_id as string, pageUpdates);
      return `Updated page: ${page.name}`;
    }
    case "plane_delete_page":
      await client.deletePage(args.project_id as string, args.page_id as string);
      return `Page ${args.page_id} deleted`;

    // States
    case "plane_list_states":
      return JSON.stringify(await client.listStates(args.project_id as string), null, 2);
    case "plane_create_state": {
      const state = await client.createState(args.project_id as string, {
        name: args.name as string,
        color: args.color as string,
        group: args.group as "backlog" | "unstarted" | "started" | "completed" | "cancelled",
        description: args.description as string,
      });
      return `Created state: ${state.name}\nID: ${state.id}`;
    }

    // Labels
    case "plane_list_labels":
      return JSON.stringify(await client.listLabels(args.project_id as string), null, 2);
    case "plane_create_label": {
      const label = await client.createLabel(args.project_id as string, {
        name: args.name as string,
        color: args.color as string,
        description: args.description as string,
      });
      return `Created label: ${label.name}\nID: ${label.id}`;
    }

    // Search
    case "plane_search":
      return JSON.stringify(await client.search(args.query as string, args.type as string), null, 2);

    // Members
    case "plane_list_members":
      return JSON.stringify(await client.listMembers(), null, 2);

    // Comments
    case "plane_list_comments":
      return JSON.stringify(await client.listComments(args.project_id as string, args.issue_id as string), null, 2);
    case "plane_add_comment": {
      const comment = await client.addComment(args.project_id as string, args.issue_id as string, args.comment as string);
      return `Comment added. ID: ${comment.id}`;
    }

    // Health Check
    case "plane_check_health": {
      const health = await client.checkHealth();
      return `✓ Connection healthy\nWorkspace: ${health.workspace}\nBase URL: ${health.baseUrl}`;
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// Export registration function
export function registerTools(server: Server, client: PlaneClient) {
  // Handle list tools request
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: toolDefinitions,
  }));

  // Handle call tool request
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      logger.info(`Calling tool: ${name}`);
      const result = await handleToolCall(client, name, args || {});
      return {
        content: [{ type: "text", text: result }],
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(`Tool ${name} failed: ${errorMessage}`);
      return {
        content: [{ type: "text", text: `Error: ${errorMessage}` }],
        isError: true,
      };
    }
  });
}
