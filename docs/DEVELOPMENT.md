# Development Guide

Complete guide for developing the Plane MCP Server.

---

## Development Environment Setup

### Prerequisites

```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version  # Should be v18.x or higher
npm --version   # Should be v9.x or higher

# Install TypeScript globally
npm install -g typescript

# Install MCP Inspector (for testing)
npm install -g @modelcontextprotocol/inspector
```

### Project Initialization

```bash
# Navigate to project
cd /a0/usr/workdir/plane-mcp

# Initialize npm project (if not done)
npm init -y

# Install dependencies
npm install @modelcontextprotocol/sdk zod node-fetch
npm install -D typescript @types/node tsx @types/node-fetch winston

# Initialize TypeScript
npx tsc --init
```

---

## Project Structure

```
plane-mcp/
├── src/
│   ├── index.ts              # Server entry point
│   ├── server.ts             # MCP server setup and tool registration (43 tools)
│   ├── client.ts             # Plane API client (full CRUD support)
│   ├── tools/                # Tool implementations (barrel export)
│   │   └── index.ts
│   ├── types/                # TypeScript type definitions
│   │   └── plane.ts          # Plane API types, DTOs, relations
│   └── utils/                # Utilities
│       ├── logger.ts         # Logging utility (winston)
│       ├── errors.ts         # Error classes
│       └── index.ts          # Barrel export
├── tests/                    # Test files
│   ├── client.test.ts
│   ├── tools.test.ts
│   └── evaluation.test.ts
├── docs/                     # Documentation
│   ├── API_REFERENCE.md      # All API endpoints
│   ├── ARCHITECTURE.md       # System design
│   ├── CONFIGURATION.md      # Config guide
│   ├── DEVELOPMENT.md        # This file
│   ├── TESTING.md            # Testing guide
│   ├── DEPLOYMENT.md         # Deployment guide
│   └── TROUBLESHOOTING.md    # Common issues
├── config/                   # Configuration templates
│   ├── .env.example          # Environment variables template
│   ├── mcp.json.example      # VSCode MCP config
│   └── tsconfig.json         # TypeScript config (reference)
├── scripts/                  # Build and utility scripts
│   └── test-connection.ts    # API connection test
├── dist/                     # Compiled output (generated)
├── package.json
├── tsconfig.json             # TypeScript compiler config
├── .env                      # Environment variables (not committed)
├── .gitignore
└── README.md
```

---

## Step-by-Step Implementation

### Step 1: Create Package.json

```json
{
  "name": "plane-mcp-server",
  "version": "1.0.0",
  "description": "MCP server for Plane project management platform",
  "type": "module",
  "main": "dist/index.js",
  "bin": {
    "plane-mcp-server": "./dist/index.js"
  },
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx src/index.ts",
    "inspect": "npx @modelcontextprotocol/inspector node dist/index.js",
    "test": "tsx tests/*.test.ts",
    "test:connection": "tsx scripts/test-connection.ts",
    "lint": "eslint src/**/*.ts",
    "format": "prettier --write src/**/*.ts"
  },
  "keywords": [
    "mcp",
    "plane",
    "project-management",
    "vscode"
  ],
  "author": "",
  "license": "AGPL-3.0",
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "node-fetch": "^3.3.0",
    "winston": "^3.11.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/node-fetch": "^2.6.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}
```

### Step 2: Create tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### Step 3: Create Type Definitions

**File:** `src/types/plane.ts`

```typescript
// Plane API Type Definitions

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

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar?: string;
}

export interface State {
  id: string;
  name: string;
  color: string;
  sequence: number;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  description?: string;
}

export interface Issue {
  id: string;
  sequence_id: number;
  name: string;
  description: string;
  description_html: string;
  priority: "urgent" | "high" | "medium" | "low" | "none";
  state: State;
  assignees: User[];
  labels: Label[];
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface Cycle {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  status: "draft" | "active" | "completed" | "cancelled";
  total_issues: number;
  completed_issues: number;
  created_at: string;
}

export interface Module {
  id: string;
  name: string;
  description: string;
  total_issues: number;
  completed_issues: number;
  created_at: string;
}

export interface Page {
  id: string;
  name: string;
  description: string;
  description_html: string;
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  comment: string;
  comment_html: string;
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: string;
  user: User;
  role: "admin" | "member" | "guest" | "viewer";
}

export interface SearchResult {
  type: "issue" | "page" | "module" | "cycle";
  id: string;
  name: string;
  description: string;
  project?: string;
  highlight?: string;
}

export interface PaginatedResponse<T> {
  results: T[];
  next_cursor?: string;
  prev_cursor?: string;
}
```

### Step 4: Create Error Classes

**File:** `src/utils/errors.ts`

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

export class NotFoundError extends PlaneAPIError {
  constructor(resource: string, id: string) {
    super(`${resource} not found: ${id}`, 404, "");
    this.name = "NotFoundError";
  }
}

export class RateLimitError extends PlaneAPIError {
  constructor(message: string, public retryAfter?: number) {
    super(message, 429, "");
    this.name = "RateLimitError";
  }
}

export class ValidationError extends PlaneAPIError {
  constructor(message: string, public field?: string) {
    super(message, 400, "");
    this.name = "ValidationError";
  }
}
```

### Step 5: Create Logger

**File:** `src/utils/logger.ts`

```typescript
import winston from "winston";

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: "plane-mcp-server" },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({ filename: "plane-mcp-error.log", level: "error" }),
    new winston.transports.File({ filename: "plane-mcp-combined.log" })
  ]
});
```

### Step 6: Create Plane API Client

**File:** `src/client.ts`

```typescript
import fetch from "node-fetch";
import { logger } from "./utils/logger.js";
import {
  PlaneAPIError,
  AuthenticationError,
  RateLimitError,
  NotFoundError
} from "./utils/errors.js";
import type { PaginatedResponse } from "./types/plane.js";

export interface PlaneClientConfig {
  baseUrl: string;
  apiKey: string;
  workspaceSlug: string;
  timeout?: number;
  maxRetries?: number;
}

export class PlaneClient {
  private baseUrl: string;
  private apiKey: string;
  private workspaceSlug: string;
  private timeout: number;
  private maxRetries: number;

  constructor(config: PlaneClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, ""); // Remove trailing slash
    this.apiKey = config.apiKey;
    this.workspaceSlug = config.workspaceSlug;
    this.timeout = config.timeout || 30000;
    this.maxRetries = config.maxRetries || 3;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}/api/v1${endpoint}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await fetch(url, {
          ...options,
          headers: {
            "X-API-Key": this.apiKey,
            "Content-Type": "application/json",
            ...options.headers,
          },
          signal: controller.signal,
        });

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

        // Handle 204 No Content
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
          throw error; // Don't retry these
        }

        // Exponential backoff for other errors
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
  async listIssues(
    projectId: string,
    filters: Record<string, string> = {}
  ): Promise<PaginatedResponse<any>> {
    const params = new URLSearchParams(filters);
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/?${params}`
    );
  }

  async getIssue(projectId: string, issueId: string): Promise<any> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/`
    );
  }

  async createIssue(
    projectId: string,
    issue: {
      name: string;
      description?: string;
      priority?: string;
      state_id?: string;
      assignee_ids?: string[];
      label_ids?: string[];
    }
  ): Promise<any> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/`,
      {
        method: "POST",
        body: JSON.stringify(issue),
      }
    );
  }

  async updateIssue(
    projectId: string,
    issueId: string,
    updates: Record<string, any>
  ): Promise<any> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/`,
      {
        method: "PATCH",
        body: JSON.stringify(updates),
      }
    );
  }

  async deleteIssue(projectId: string, issueId: string): Promise<void> {
    await this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/`,
      { method: "DELETE" }
    );
  }

  // Cycle methods
  async listCycles(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/cycles/`
    );
  }

  // Module methods
  async listModules(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/modules/`
    );
  }

  // Page methods
  async listPages(projectId: string): Promise<PaginatedResponse<any>> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/pages/`
    );
  }

  // Search methods
  async search(query: string, type?: string): Promise<PaginatedResponse<any>> {
    const params = new URLSearchParams({ q: query });
    if (type) params.append("type", type);
    return this.request(
      `/workspaces/${this.workspaceSlug}/search/?${params}`
    );
  }

  // Member methods
  async listMembers(): Promise<PaginatedResponse<any>> {
    return this.request(`/workspaces/${this.workspaceSlug}/members/`);
  }

  // Comment methods
  async listComments(
    projectId: string,
    issueId: string
  ): Promise<PaginatedResponse<any>> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/comments/`
    );
  }

  async addComment(
    projectId: string,
    issueId: string,
    comment: string
  ): Promise<any> {
    return this.request(
      `/workspaces/${this.workspaceSlug}/projects/${projectId}/work-items/${issueId}/comments/`,
      {
        method: "POST",
        body: JSON.stringify({ comment }),
      }
    );
  }
}
```

### Step 7: Create Tool Implementations

**File:** `src/tools/issues.ts`

```typescript
import { z } from "zod";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { PlaneClient } from "../client.js";
import { logger } from "../utils/logger.js";

export function registerIssueTools(server: Server, client: PlaneClient) {
  // List Issues
  server.registerTool(
    "plane_list_issues",
    {
      description: "List issues in a project with optional filters",
      inputSchema: z.object({
        project_id: z.string().describe("Project ID"),
        priority: z
          .enum(["urgent", "high", "medium", "low", "none"])
          .optional()
          .describe("Filter by priority"),
        state_id: z.string().optional().describe("Filter by state ID"),
        assignee_id: z.string().optional().describe("Filter by assignee ID"),
        cursor: z.string().optional().describe("Pagination cursor"),
      }),
    },
    async ({ project_id, priority, state_id, assignee_id, cursor }) => {
      try {
        const filters: Record<string, string> = {};
        if (priority) filters.priority = priority;
        if (state_id) filters.state_id = state_id;
        if (assignee_id) filters.assignee_id = assignee_id;
        if (cursor) filters.cursor = cursor;

        const issues = await client.listIssues(project_id, filters);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(issues, null, 2),
            },
          ],
        };
      } catch (error) {
        logger.error("Failed to list issues", error);
        throw error;
      }
    }
  );

  // Get Issue
  server.registerTool(
    "plane_get_issue",
    {
      description: "Get details of a specific issue",
      inputSchema: z.object({
        project_id: z.string().describe("Project ID"),
        issue_id: z.string().describe("Issue ID"),
      }),
    },
    async ({ project_id, issue_id }) => {
      try {
        const issue = await client.getIssue(project_id, issue_id);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(issue, null, 2),
            },
          ],
        };
      } catch (error) {
        logger.error("Failed to get issue", error);
        throw error;
      }
    }
  );

  // Create Issue
  server.registerTool(
    "plane_create_issue",
    {
      description: "Create a new issue in a project",
      inputSchema: z.object({
        project_id: z.string().describe("Project ID"),
        name: z.string().describe("Issue title"),
        description: z.string().optional().describe("Issue description (markdown supported)"),
        priority: z
          .enum(["urgent", "high", "medium", "low", "none"])
          .optional()
          .describe("Issue priority"),
        state_id: z.string().optional().describe("Initial state ID"),
      }),
    },
    async ({ project_id, name, description, priority, state_id }) => {
      try {
        const issue = await client.createIssue(project_id, {
          name,
          description: description || "",
          priority,
          state_id,
        });

        return {
          content: [
            {
              type: "text",
              text: `Created issue #${issue.sequence_id}: ${issue.name}
ID: ${issue.id}`,
            },
          ],
        };
      } catch (error) {
        logger.error("Failed to create issue", error);
        throw error;
      }
    }
  );

  // Update Issue
  server.registerTool(
    "plane_update_issue",
    {
      description: "Update an existing issue",
      inputSchema: z.object({
        project_id: z.string().describe("Project ID"),
        issue_id: z.string().describe("Issue ID"),
        name: z.string().optional().describe("New title"),
        description: z.string().optional().describe("New description"),
        priority: z
          .enum(["urgent", "high", "medium", "low", "none"])
          .optional()
          .describe("New priority"),
        state_id: z.string().optional().describe("New state ID"),
      }),
    },
    async ({ project_id, issue_id, name, description, priority, state_id }) => {
      try {
        const updates: Record<string, any> = {};
        if (name) updates.name = name;
        if (description) updates.description = description;
        if (priority) updates.priority = priority;
        if (state_id) updates.state_id = state_id;

        const issue = await client.updateIssue(project_id, issue_id, updates);

        return {
          content: [
            {
              type: "text",
              text: `Updated issue #${issue.sequence_id}: ${issue.name}`,
            },
          ],
        };
      } catch (error) {
        logger.error("Failed to update issue", error);
        throw error;
      }
    }
  );

  // Delete Issue
  server.registerTool(
    "plane_delete_issue",
    {
      description: "Delete an issue",
      inputSchema: z.object({
        project_id: z.string().describe("Project ID"),
        issue_id: z.string().describe("Issue ID"),
      }),
    },
    async ({ project_id, issue_id }) => {
      try {
        await client.deleteIssue(project_id, issue_id);

        return {
          content: [
            {
              type: "text",
              text: `Issue ${issue_id} deleted successfully`,
            },
          ],
        };
      } catch (error) {
        logger.error("Failed to delete issue", error);
        throw error;
      }
    }
  );
}
```

### Step 8: Create Server Entry Point

**File:** `src/index.ts`

```typescript
#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { PlaneClient } from "./client.js";
import { registerTools } from "./server.js";
import { logger } from "./utils/logger.js";

async function main() {
  try {
    // Validate environment variables
    const apiKey = process.env.PLANE_API_KEY;
    const workspaceSlug = process.env.PLANE_WORKSPACE;
    const baseUrl = process.env.PLANE_BASE_URL || "https://api.plane.so";

    if (!apiKey || !workspaceSlug) {
      throw new Error(
        "Missing required environment variables: PLANE_API_KEY and PLANE_WORKSPACE"
      );
    }

    // Create Plane API client
    const client = new PlaneClient({
      baseUrl,
      apiKey,
      workspaceSlug,
      timeout: parseInt(process.env.REQUEST_TIMEOUT || "30000"),
      maxRetries: parseInt(process.env.MAX_RETRIES || "3"),
    });

    // Create MCP server
    const server = new Server(
      {
        name: "plane-mcp-server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Register all tools
    registerTools(server, client);

    // Start server
    const transport = new StdioServerTransport();
    await server.connect(transport);

    logger.info("Plane MCP Server running on stdio");
    logger.info(`Connected to: ${baseUrl}`);
    logger.info(`Workspace: ${workspaceSlug}`);

  } catch (error) {
    logger.error("Fatal error starting server", error);
    process.exit(1);
  }
}

main();
```

### Step 9: Create Server Tool Registration

**File:** `src/server.ts`

```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { PlaneClient } from "./client.js";
import { registerIssueTools } from "./tools/issues.js";
import { registerProjectTools } from "./tools/projects.js";
import { registerWorkspaceTools } from "./tools/workspaces.js";
import { registerCycleTools } from "./tools/cycles.js";
import { registerModuleTools } from "./tools/modules.js";
import { registerPageTools } from "./tools/pages.js";
import { registerSearchTools } from "./tools/search.js";
import { registerMemberTools } from "./tools/members.js";
import { registerCommentTools } from "./tools/comments.js";

export function registerTools(server: Server, client: PlaneClient) {
  registerWorkspaceTools(server, client);
  registerProjectTools(server, client);
  registerIssueTools(server, client);
  registerCycleTools(server, client);
  registerModuleTools(server, client);
  registerPageTools(server, client);
  registerSearchTools(server, client);
  registerMemberTools(server, client);
  registerCommentTools(server, client);
}
```

---

## Build and Run

### Build

```bash
# Compile TypeScript
npm run build

# Output will be in dist/ directory
```

### Run in Development Mode

```bash
# Run with tsx (no build needed)
npm run dev
```

### Run Production Build

```bash
# Build first
npm run build

# Then run
npm start
```

### Test with MCP Inspector

```bash
# Build first
npm run build

# Run inspector
npm run inspect
```

---

## Code Quality

### Linting

```bash
# Install ESLint
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin

# Create .eslintrc.json
cat > .eslintrc.json << EOF
{
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended"
  ],
  "env": {
    "node": true,
    "es2022": true
  },
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-function-return-type": "off"
  }
}
EOF

# Run linting
npm run lint
```

### Formatting

```bash
# Install Prettier
npm install -D prettier

# Create .prettierrc
cat > .prettierrc << EOF
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2
}
EOF

# Run formatting
npm run format
```

---

*Generated: 2026-03-24 21:21:35*
