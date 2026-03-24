# Plane API Reference

Complete reference for Plane REST API endpoints used by the MCP server.

---

## Base URL

| Instance Type | Base URL |
|--------------|----------|
| **Cloud** | `https://api.plane.so` |
| **Self-Hosted** | `http://your-instance.com` |

All API paths should be prefixed with `/api/v1`.

**Example:**
```
https://api.plane.so/api/v1/workspaces/
```

---

## Authentication

### API Key Authentication (Recommended)

Include the `X-API-Key` header in all requests:

```bash
curl -X GET "https://api.plane.so/api/v1/workspaces/" \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json"
```

### OAuth 2.0 Authentication

Include the `Authorization` header with Bearer token:

```bash
curl -X GET "https://api.plane.so/api/v1/workspaces/" \
  -H "Authorization: Bearer your-oauth-token" \
  -H "Content-Type: application/json"
```

---

## Workspaces

### List Workspaces

**Endpoint:** `GET /api/v1/workspaces/`

**Description:** Retrieve all workspaces accessible to the authenticated user.

**Response:**
```json
{
  "results": [
    {
      "id": "workspace-id",
      "name": "My Workspace",
      "slug": "my-workspace",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**MCP Tool:** `plane_list_workspaces`

---

## Projects

### List Projects

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/`

**Description:** Retrieve all projects in a workspace.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `workspace_slug` | string | Workspace slug identifier |

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `cursor` | string | Pagination cursor |
| `per_page` | integer | Results per page (default: 20) |

**Response:**
```json
{
  "results": [
    {
      "id": "project-id",
      "name": "Project Alpha",
      "description": "Project description",
      "workspace": "workspace-id",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "next_cursor": "eyJpZCI6MTB9"
}
```

**MCP Tool:** `plane_list_projects`

### Get Project

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/`

**Description:** Retrieve details of a specific project.

**MCP Tool:** `plane_get_project`

---

## Work Items (Issues)

### List Issues

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/`

**Description:** Retrieve all issues in a project with optional filters.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `workspace_slug` | string | Workspace slug |
| `project_id` | string | Project ID |

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `cursor` | string | Pagination cursor |
| `priority` | string | Filter by priority (urgent, high, medium, low, none) |
| `state_id` | string | Filter by state ID |
| `assignee_id` | string | Filter by assignee ID |
| `labels` | string | Filter by label IDs (comma-separated) |
| `created_by` | string | Filter by creator ID |
| `order_by` | string | Sort field (created_at, updated_at, priority, etc.) |
| `direction` | string | Sort direction (asc, desc) |

**Response:**
```json
{
  "results": [
    {
      "id": "issue-id",
      "sequence_id": 123,
      "name": "Fix login bug",
      "description": "<p>Login fails when...</p>",
      "description_html": "<p>Login fails when...</p>",
      "priority": "high",
      "state": {
        "id": "state-id",
        "name": "In Progress",
        "color": "#3B82F6"
      },
      "assignees": [
        {
          "id": "user-id",
          "email": "user@example.com",
          "display_name": "John Doe"
        }
      ],
      "labels": [
        {
          "id": "label-id",
          "name": "Bug",
          "color": "#EF4444"
        }
      ],
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "next_cursor": "eyJpZCI6MTB9"
}
```

**MCP Tool:** `plane_list_issues`

### Get Issue

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/`

**Description:** Retrieve details of a specific issue.

**MCP Tool:** `plane_get_issue`

### Create Issue

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/`

**Description:** Create a new issue in a project.

**Request Body:**
```json
{
  "name": "Fix login bug",
  "description": "Login fails when password contains special characters",
  "priority": "high",
  "state_id": "state-id",
  "assignee_ids": ["user-id"],
  "label_ids": ["label-id"]
}
```

**Response:**
```json
{
  "id": "issue-id",
  "sequence_id": 124,
  "name": "Fix login bug",
  "description": "Login fails when password contains special characters",
  "priority": "high",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**MCP Tool:** `plane_create_issue`

### Update Issue

**Endpoint:** `PATCH /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/`

**Description:** Update an existing issue.

**Request Body:**
```json
{
  "name": "Updated title",
  "priority": "urgent",
  "state_id": "new-state-id"
}
```

**MCP Tool:** `plane_update_issue`

### Delete Issue

**Endpoint:** `DELETE /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/`

**Description:** Delete an issue.

**MCP Tool:** `plane_delete_issue`

---

## Cycles (Sprints)

### List Cycles

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/cycles/`

**Description:** Retrieve all cycles (sprints) in a project.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `cursor` | string | Pagination cursor |
| `include_issues` | boolean | Include issue counts |

**Response:**
```json
{
  "results": [
    {
      "id": "cycle-id",
      "name": "Sprint 24",
      "description": "Sprint description",
      "start_date": "2024-01-01",
      "end_date": "2024-01-14",
      "status": "active",
      "total_issues": 25,
      "completed_issues": 18,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**MCP Tool:** `plane_list_cycles`

### Get Cycle

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/cycles/{cycle_id}/`

**MCP Tool:** `plane_get_cycle`

---

## Modules

### List Modules

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/modules/`

**Description:** Retrieve all modules (epics/groups) in a project.

**Response:**
```json
{
  "results": [
    {
      "id": "module-id",
      "name": "Authentication Module",
      "description": "User authentication features",
      "total_issues": 15,
      "completed_issues": 10,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**MCP Tool:** `plane_list_modules`

### Get Module

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/modules/{module_id}/`

**MCP Tool:** `plane_get_module`

---

## Pages (Documentation)

### List Pages

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/pages/`

**Description:** Retrieve all documentation pages in a project.

**Response:**
```json
{
  "results": [
    {
      "id": "page-id",
      "name": "API Documentation",
      "description": "API reference guide",
      "created_by": "user-id",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**MCP Tool:** `plane_list_pages`

### Get Page

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/pages/{page_id}/`

**Description:** Retrieve page content.

**Response:**
```json
{
  "id": "page-id",
  "name": "API Documentation",
  "description": "<h1>API Reference</h1><p>...</p>",
  "description_html": "<h1>API Reference</h1><p>...</p>",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**MCP Tool:** `plane_get_page`

---

## Search

### Search Resources

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/search/`

**Description:** Search across all resources in a workspace.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `query` | string | Search query string |
| `type` | string | Resource type (issue, page, module, cycle) |
| `project_id` | string | Filter by project |

**Response:**
```json
{
  "results": [
    {
      "type": "issue",
      "id": "issue-id",
      "name": "Search feature",
      "description": "Implement search...",
      "project": "project-id",
      "highlight": "Implement <mark>search</mark> functionality"
    }
  ]
}
```

**MCP Tool:** `plane_search`

---

## Members

### List Members

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/members/`

**Description:** Retrieve all members of a workspace.

**Response:**
```json
{
  "results": [
    {
      "id": "member-id",
      "user": {
        "id": "user-id",
        "email": "user@example.com",
        "display_name": "John Doe",
        "avatar": "https://..."
      },
      "role": "admin"
    }
  ]
}
```

**MCP Tool:** `plane_list_members`

---

## Comments

### List Comments

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/comments/`

**Description:** Retrieve all comments on an issue.

**Response:**
```json
{
  "results": [
    {
      "id": "comment-id",
      "comment": "<p>This is a comment</p>",
      "created_by": {
        "id": "user-id",
        "display_name": "John Doe"
      },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**MCP Tool:** `plane_list_comments`

### Add Comment

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/comments/`

**Request Body:**
```json
{
  "comment": "<p>This is my comment</p>"
}
```

**MCP Tool:** `plane_add_comment`

---

## States

### List States

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/states/`

**Description:** Retrieve all states (workflow statuses) in a project.

**Response:**
```json
{
  "results": [
    {
      "id": "state-id",
      "name": "Todo",
      "color": "#6B7280",
      "sequence": 1
    },
    {
      "id": "state-id",
      "name": "In Progress",
      "color": "#3B82F6",
      "sequence": 2
    },
    {
      "id": "state-id",
      "name": "Done",
      "color": "#10B981",
      "sequence": 3
    }
  ]
}
```

**MCP Tool:** `plane_list_states`

### Create State

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/states/`

**Description:** Create a new workflow state.

**Request Body:**
```json
{
  "name": "In Review",
  "color": "#8B5CF6",
  "group": "started",
  "description": "Issues under review"
}
```

**MCP Tool:** `plane_create_state`

---

## Labels

### List Labels

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/labels/`

**Description:** Retrieve all labels in a project.

**Response:**
```json
{
  "results": [
    {
      "id": "label-id",
      "name": "Bug",
      "color": "#EF4444",
      "description": "Bug reports"
    },
    {
      "id": "label-id",
      "name": "Feature",
      "color": "#3B82F6",
      "description": "New features"
    }
  ]
}
```

**MCP Tool:** `plane_list_labels`

### Create Label

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/labels/`

**Description:** Create a new label.

**Request Body:**
```json
{
  "name": "Enhancement",
  "color": "#10B981",
  "description": "Enhancement requests"
}
```

**MCP Tool:** `plane_create_label`

---

## Issue Activity

### List Issue Activity

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/activities/`

**Description:** Retrieve the activity history (changelog) for an issue.

**Response:**
```json
{
  "results": [
    {
      "id": "activity-id",
      "field": "state",
      "old_value": "Todo",
      "new_value": "In Progress",
      "verb": "updated",
      "actor": {
        "id": "user-id",
        "display_name": "John Doe"
      },
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**MCP Tool:** `plane_list_issue_activity`

---

## Issue Links

### List Issue Links

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/links/`

**Description:** Retrieve all external links attached to an issue.

**MCP Tool:** `plane_list_issue_links`

### Create Issue Link

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/links/`

**Description:** Add an external link to an issue.

**Request Body:**
```json
{
  "title": "GitHub PR",
  "url": "https://github.com/org/repo/pull/123"
}
```

**MCP Tool:** `plane_create_issue_link`

### Delete Issue Link

**Endpoint:** `DELETE /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/links/{link_id}/`

**MCP Tool:** `plane_delete_issue_link`

---

## Issue Relations

### List Issue Relations

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/relations/`

**Description:** Retrieve all relations for an issue.

**Response:**
```json
{
  "results": [
    {
      "id": "relation-id",
      "issue": "issue-id",
      "related_issue": "other-issue-id",
      "relation_type": "blocked_by",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**MCP Tool:** `plane_list_issue_relations`

### Create Issue Relation

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/relations/`

**Description:** Create a relation between two issues.

**Request Body:**
```json
{
  "related_issue": "other-issue-id",
  "relation_type": "blocked_by"
}
```

**Relation Types:**
- `blocked_by` - This issue is blocked by the related issue
- `blocks` - This issue blocks the related issue
- `relates_to` - General relationship
- `duplicate` - This issue is a duplicate of the related issue

**MCP Tool:** `plane_create_issue_relation`

---

## Sub-Issues

### List Sub-Issues

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/work-items/{issue_id}/sub-issues/`

**Description:** Retrieve all child issues of a parent issue.

**MCP Tool:** `plane_list_sub_issues`

---

## Cycle Issues

### List Cycle Issues

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/cycles/{cycle_id}/cycle-issues/`

**Description:** Retrieve all issues assigned to a specific cycle.

**MCP Tool:** `plane_list_cycle_issues`

### Add Issues to Cycle

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/cycles/{cycle_id}/cycle-issues/`

**Description:** Add issues to a cycle.

**Request Body:**
```json
{
  "issues": ["issue-id-1", "issue-id-2"]
}
```

**MCP Tool:** `plane_add_issues_to_cycle`

### Remove Issue from Cycle

**Endpoint:** `DELETE /api/v1/workspaces/{workspace_slug}/projects/{project_id}/cycles/{cycle_id}/cycle-issues/{issue_id}/`

**MCP Tool:** `plane_remove_issue_from_cycle`

---

## Module Issues

### List Module Issues

**Endpoint:** `GET /api/v1/workspaces/{workspace_slug}/projects/{project_id}/modules/{module_id}/module-issues/`

**Description:** Retrieve all issues assigned to a specific module.

**MCP Tool:** `plane_list_module_issues`

### Add Issues to Module

**Endpoint:** `POST /api/v1/workspaces/{workspace_slug}/projects/{project_id}/modules/{module_id}/module-issues/`

**Description:** Add issues to a module.

**Request Body:**
```json
{
  "issues": ["issue-id-1", "issue-id-2"]
}
```

**MCP Tool:** `plane_add_issues_to_module`

### Remove Issue from Module

**Endpoint:** `DELETE /api/v1/workspaces/{workspace_slug}/projects/{project_id}/modules/{module_id}/module-issues/{issue_id}/`

**MCP Tool:** `plane_remove_issue_from_module`

---

## Health Check

### Check Connection

**Endpoint:** `GET /api/v1/workspaces/`

**Description:** Verify connectivity to the Plane instance by listing workspaces.

**MCP Tool:** `plane_check_health`

---

## Error Responses

### Common HTTP Status Codes

| Code | Description | Handling |
|------|-------------|----------|
| `200` | Success | Process response |
| `201` | Created | Resource created successfully |
| `204` | No Content | Delete successful |
| `400` | Bad Request | Check request parameters |
| `401` | Unauthorized | Check API key |
| `403` | Forbidden | Insufficient permissions |
| `404` | Not Found | Check resource ID |
| `429` | Rate Limited | Wait and retry |
| `500` | Server Error | Retry with backoff |

### Error Response Format

```json
{
  "error": "Invalid API key provided",
  "error_code": "AUTH_INVALID_API_KEY",
  "detail": {
    "field": "X-API-Key",
    "message": "The provided API key is invalid or expired"
  }
}
```

---

## Rate Limiting

### Cloud Instance Limits

| Tier | Requests/Minute | Requests/Day |
|------|-----------------|---------------|
| **Free** | 60 | 10,000 |
| **Pro** | 300 | 100,000 |
| **Enterprise** | 1000+ | Unlimited |

### Rate Limit Headers

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640000000
```

### Self-Hosted Configuration

For self-hosted instances, rate limits are configurable in Plane settings.

---

## Pagination

Plane uses cursor-based pagination for list endpoints.

### Request

```bash
# First page
curl "https://api.plane.so/api/v1/workspaces/my-workspace/projects/"

# Next page
curl "https://api.plane.so/api/v1/workspaces/my-workspace/projects/?cursor=eyJpZCI6MTB9"
```

### Response

```json
{
  "results": [...],
  "next_cursor": "eyJpZCI6MjB9",
  "prev_cursor": null
}
```

---

*Generated: 2026-03-24 21:20:04*
