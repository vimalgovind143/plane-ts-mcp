# Plane MCP Server - Architecture

## System Overview

This document describes the architecture of the Plane MCP Server, including components, data flow, and design decisions.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              VSCode Client                               │
│                    (MCP Extension for VSCode)                            │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    MCP Client (Extension)                        │    │
│  │  • Tool Discovery & Invocation                                   │    │
│  │  • JSON-RPC 2.0 Communication                                    │    │
│  │  • Result Rendering                                              │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ JSON-RPC 2.0 over stdio
                                    │ (stdin/stdout)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         Plane MCP Server                                 │
│                        (Node.js Application)                             │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                      Server Core (server.ts)                     │    │
│  │  • MCP Server Initialization                                     │    │
│  │  • Tool Registration                                             │    │
│  │  • Transport Configuration (stdio)                               │    │
│  │  • Capability Declaration                                        │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Tools Layer (src/tools/)                      │    │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │    │
│  │  │ workspaces.ts│ │ projects.ts  │ │  issues.ts   │             │    │
│  │  └──────────────┘ └──────────────┘ └──────────────┘             │    │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │    │
│  │  │  cycles.ts   │ │  modules.ts  │ │  pages.ts    │             │    │
│  │  └──────────────┘ └──────────────┘ └──────────────┘             │    │
│  │  ┌──────────────┐ ┌──────────────┐                              │    │
│  │  │  search.ts   │ │  members.ts  │                              │    │
│  │  └──────────────┘ └──────────────┘                              │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                   Plane API Client (client.ts)                   │    │
│  │  • HTTP Request Management (axios/fetch)                         │    │
│  │  • Authentication (API Key / OAuth)                              │    │
│  │  • Error Handling & Retry Logic                                  │    │
│  │  • Response Parsing & Normalization                              │    │
│  │  • Pagination Support                                            │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Utilities (src/utils/)                        │    │
│  │  • Logger (winston/pino)                                         │    │
│  │  • Error Classes                                                 │    │
│  │  • Type Definitions                                              │    │
│  │  • Helper Functions                                              │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTPS REST API
                                    │ (JSON over HTTP)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Plane Instance                                 │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Plane Cloud (api.plane.so)                    │    │
│  │                    OR                                            │    │
│  │              Self-Hosted (your-domain.com)                       │    │
│  │                                                                  │    │
│  │  REST API Endpoints:                                             │    │
│  │  • /api/v1/workspaces/                                           │    │
│  │  • /api/v1/workspaces/{slug}/projects/                           │    │
│  │  • /api/v1/workspaces/{slug}/projects/{id}/work-items/           │    │
│  │  • /api/v1/workspaces/{slug}/projects/{id}/cycles/               │    │
│  │  • /api/v1/workspaces/{slug}/projects/{id}/modules/              │    │
│  │  • /api/v1/workspaces/{slug}/projects/{id}/pages/                │    │
│  │  • /api/v1/workspaces/{slug}/search/                             │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. VSCode MCP Client

**Purpose:** Provides the user interface for interacting with Plane through MCP tools.

**Responsibilities:**
- Tool discovery and listing
- Tool invocation with parameters
- Result rendering in chat interface
- Error display and user feedback

**Configuration Location:** `.vscode/mcp.json`

---

### 2. MCP Server Core

**File:** `src/server.ts`

**Purpose:** Initializes and configures the MCP server instance.

**Responsibilities:**
- Create MCP Server instance with capabilities
- Register all tools with schemas and handlers
- Configure transport (stdio for local)
- Handle server lifecycle (start, stop, errors)

**Key Code:**
```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  { name: "plane-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const transport = new StdioServerTransport();
await server.connect(transport);
```

---

### 3. Tools Layer

**Directory:** `src/tools/`

**Purpose:** Implements individual MCP tools that expose Plane API functionality.

**Tool Structure:**
```typescript
// Example: src/tools/issues.ts
import { z } from "zod";

server.registerTool(
  "plane_list_issues",
  {
    description: "List issues in a project with optional filters",
    inputSchema: z.object({
      project_id: z.string().describe("Project ID"),
      priority: z.enum(["urgent", "high", "medium", "low", "none"]).optional(),
      state_id: z.string().optional(),
      assignee_id: z.string().optional(),
      cursor: z.string().optional().describe("Pagination cursor"),
    }),
  },
  async ({ project_id, priority, state_id, assignee_id, cursor }) => {
    // Implementation
  }
);
```

**Tool Categories:**

| Category | Tools | Read-Only |
|----------|-------|-----------|
| **Workspaces** | `plane_list_workspaces` | ✅ |
| **Projects** | `plane_list_projects`, `plane_get_project` | ✅ |
| **Issues** | `plane_list_issues`, `plane_get_issue`, `plane_create_issue`, `plane_update_issue`, `plane_delete_issue`, `plane_list_sub_issues`, `plane_list_issue_activity` | Mixed |
| **Issue Links** | `plane_list_issue_links`, `plane_create_issue_link`, `plane_delete_issue_link` | Mixed |
| **Issue Relations** | `plane_list_issue_relations`, `plane_create_issue_relation` | Mixed |
| **Cycles** | `plane_list_cycles`, `plane_get_cycle`, `plane_create_cycle`, `plane_update_cycle`, `plane_delete_cycle`, `plane_list_cycle_issues`, `plane_add_issues_to_cycle`, `plane_remove_issue_from_cycle` | Mixed |
| **Modules** | `plane_list_modules`, `plane_get_module`, `plane_create_module`, `plane_update_module`, `plane_delete_module`, `plane_list_module_issues`, `plane_add_issues_to_module`, `plane_remove_issue_from_module` | Mixed |
| **Pages** | `plane_list_pages`, `plane_get_page`, `plane_create_page`, `plane_update_page`, `plane_delete_page` | Mixed |
| **States** | `plane_list_states`, `plane_create_state` | Mixed |
| **Labels** | `plane_list_labels`, `plane_create_label` | Mixed |
| **Search** | `plane_search` | ✅ |
| **Members** | `plane_list_members` | ✅ |
| **Comments** | `plane_list_comments`, `plane_add_comment` | Mixed |
| **Health** | `plane_check_health` | ✅ |

---

### 4. Plane API Client

**File:** `src/client.ts`

**Purpose:** Handles all communication with the Plane API.

**Responsibilities:**
- HTTP request construction and execution
- Authentication header management
- Response parsing and normalization
- Error handling and retry logic
- Pagination support

**Key Features:**

```typescript
export class PlaneClient {
  private baseUrl: string;
  private apiKey: string;
  private workspaceSlug: string;
  private timeout: number;
  private maxRetries: number;

  constructor(config: PlaneConfig) {
    this.baseUrl = config.baseUrl || "https://api.plane.so";
    this.apiKey = config.apiKey;
    this.workspaceSlug = config.workspaceSlug;
    this.timeout = config.timeout || 30000;
    this.maxRetries = config.maxRetries || 3;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    // Authentication
    // Retry logic
    // Error handling
    // Response parsing
  }
}
```

---

### 5. Utilities

**Directory:** `src/utils/`

#### Logger (`logger.ts`)
```typescript
import winston from "winston";

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "plane-mcp.log" })
  ]
});
```

#### Error Classes (`errors.ts`)
```typescript
export class PlaneAPIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public responseBody: string
  ) {
    super(message);
    this.name = "PlaneAPIError";
  }
}

export class AuthenticationError extends PlaneAPIError {
  constructor(message: string) {
    super(message, 401, "");
    this.name = "AuthenticationError";
  }
}

export class RateLimitError extends PlaneAPIError {
  constructor(message: string, public retryAfter?: number) {
    super(message, 429, "");
    this.name = "RateLimitError";
  }
}
```

#### Type Definitions (`types/plane.ts`)
```typescript
export interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  workspace: string;
  created_at: string;
  updated_at: string;
}

export interface Issue {
  id: string;
  sequence_id: number;
  name: string;
  description: string;
  priority: "urgent" | "high" | "medium" | "low" | "none";
  state: State;
  assignees: User[];
  labels: Label[];
  created_at: string;
  updated_at: string;
}
```

---

## Data Flow

### Request Flow

```
1. User invokes tool in VSCode
         │
         ▼
2. MCP Extension sends JSON-RPC request via stdio
         │
         ▼
3. MCP Server receives and validates request
         │
         ▼
4. Tool handler executes with parameters
         │
         ▼
5. Plane API Client makes HTTP request
         │
         ▼
6. Plane API returns JSON response
         │
         ▼
7. Response is parsed and formatted
         │
         ▼
8. Result sent back via stdio
         │
         ▼
9. VSCode displays result to user
```

### Error Flow

```
1. Error occurs (network, API, validation)
         │
         ▼
2. Error caught and classified
         │
         ▼
3. Actionable error message created
         │
         ▼
4. Error sent in JSON-RPC response
         │
         ▼
5. VSCode displays error to user
```

---

## Security Architecture

### Authentication Flow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   VSCode    │     │  MCP Server  │     │ Plane API   │
│   Client    │     │              │     │             │
└──────┬──────┘     └──────┬───────┘     └──────┬──────┘
       │                   │                     │
       │  Tool Request     │                     │
       │──────────────────>│                     │
       │                   │                     │
       │                   │  X-API-Key Header   │
       │                   │────────────────────>│
       │                   │                     │
       │                   │  JSON Response      │
       │                   │<────────────────────│
       │                   │                     │
       │  Tool Result      │                     │
       │<──────────────────│                     │
       │                   │                     │
```

### Security Measures

| Layer | Measure | Implementation |
|-------|---------|----------------|
| **Transport** | Local stdio | No network exposure |
| **Authentication** | API Key | X-API-Key header |
| **Secrets** | Environment variables | .env file (not committed) |
| **Input Validation** | Zod schemas | All tool inputs validated |
| **Error Handling** | Sanitized errors | No sensitive data in errors |
| **Logging** | Structured logs | No secrets logged |

---

## Scalability Considerations

### Current Design (Local stdio)

- **Pros:** Simple, secure, low latency
- **Cons:** Tied to single VSCode instance
- **Use Case:** Individual developer workflow

### Future Design (Remote HTTP)

- **Transport:** Streamable HTTP
- **Pros:** Shared across team, cloud deployment
- **Cons:** More complex, requires authentication
- **Use Case:** Team collaboration

---

## Performance Considerations

### Optimization Strategies

| Area | Strategy | Implementation |
|------|----------|----------------|
| **Pagination** | Cursor-based pagination | Use Plane's cursor API |
| **Caching** | In-memory cache for read-only ops | Optional Redis for shared cache |
| **Rate Limiting** | Exponential backoff | Built into API client |
| **Batching** | Batch requests where possible | Future enhancement |
| **Compression** | Gzip for large responses | HTTP header negotiation |

---

## Monitoring & Observability

### Logging Strategy

```typescript
// Log levels
logger.error("API request failed", { endpoint, statusCode });
logger.warn("Rate limit approaching", { remaining, resetAt });
logger.info("Tool executed", { tool, duration });
logger.debug("Request details", { endpoint, params });
```

### Metrics to Track

- Tool invocation count
- API request latency
- Error rate by type
- Rate limit hits
- Cache hit rate (if implemented)

---

## Version Compatibility

| Component | Minimum Version | Recommended |
|-----------|-----------------|-------------|
| **Node.js** | 18.x | 20.x LTS |
| **TypeScript** | 5.0 | 5.3+ |
| **MCP SDK** | 1.0.0 | Latest |
| **Plane API** | v0.14.0 | v0.20.0+ |
| **VSCode** | 1.85.x | Latest |

---

*Generated: 2026-03-24 21:19:10*
