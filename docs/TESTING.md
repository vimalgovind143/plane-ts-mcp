# Testing Guide

Comprehensive testing strategy for the Plane MCP Server.

---

## Testing Overview

| Test Type | Purpose | Tools | Status |
|-----------|---------|-------|--------|
| **Unit Tests** | Test individual functions | Vitest | ✅ 75 tests |
| **Integration Tests** | Test API client | Vitest + mocked fetch | ✅ Included |
| **Error Tests** | Test error handling | Vitest | ✅ Included |
| **Tool Tests** | Test MCP tool definitions | Vitest | ✅ Included |
| **MCP Inspector** | Test tool invocation | MCP Inspector | Manual |
| **E2E Tests** | Test full workflow | VSCode + MCP | Manual |

---

## Test Suite Structure

```
tests/
├── client.test.ts      # PlaneClient unit tests (30 tests)
├── errors.test.ts      # Error handling tests (15 tests)
├── tools.test.ts       # Tool definitions tests (18 tests)
└── integration.test.ts # Integration workflow tests (12 tests)
```

---

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage

# Run specific test file
npm test -- tests/client.test.ts

# Watch mode for development
npm run test:watch
```

---

## Unit Testing

### Client Tests

Located in `tests/client.test.ts`, covers:

- **Initialization** - Config handling, URL normalization
- **Workspace APIs** - `listWorkspaces()`
- **Project APIs** - `listProjects()`, `getProject()`
- **Issue APIs** - Full CRUD operations, filtering
- **Cycle APIs** - CRUD + issue assignment
- **Module APIs** - CRUD + issue assignment
- **Page APIs** - CRUD operations
- **State/Label APIs** - List and create
- **Comments** - List and add
- **Links/Relations** - Issue links and relations
- **Search** - Query and type filtering
- **Health Check** - Connection verification

### Example Test

```typescript
describe('PlaneClient', () => {
  let client: PlaneClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new PlaneClient({
      baseUrl: 'https://api.plane.so',
      apiKey: 'test-key',
      workspaceSlug: 'test-ws',
    });
  });

  it('should create an issue', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: () => Promise.resolve({ id: 'issue-1', name: 'New Issue' }),
    });

    const result = await client.createIssue('proj-1', {
      name: 'New Issue',
      priority: 'high',
    });

    expect(result.id).toBe('issue-1');
  });
});
```

---

## Error Handling Tests

Located in `tests/errors.test.ts`, covers:

- **PlaneAPIError** - Generic API errors
- **AuthenticationError** - 401 responses
- **NotFoundError** - 404 responses
- **RateLimitError** - 429 responses with retry info
- **ValidationError** - 400 responses with field info
- **Retry Logic** - Network errors and 5xx retries

---

## Tool Definition Tests

Located in `tests/tools.test.ts`, covers:

- **Tool Registration** - MCP handler setup
- **Tool Count** - Verifies all 47 tools defined
- **Tool Categories** - Workspace, Project, Issue, Cycle, Module, Page, etc.
- **Input Schemas** - JSON Schema validation for required fields

### Tool Categories Tested

| Category | Tools |
|----------|-------|
| Workspaces | 1 |
| Projects | 2 |
| Issues | 7 |
| Issue Links/Relations | 5 |
| Cycles | 8 |
| Modules | 8 |
| Pages | 5 |
| States | 3 |
| Labels | 2 |
| Search/Members/Comments | 5 |
| Health | 1 |

---

## Integration Tests

Located in `tests/integration.test.ts`, covers:

### Issue Workflow
- Create → Get → Update → Delete issue
- Add issue to cycle

### Project Exploration
- List projects
- Get project details
- List states and labels

### Search Functionality
- Search across resources
- Filter by type

### Issue Relations
- Create and list relations

### Module Management
- Create module
- Add/list module issues

### Page Management
- Create and update pages

### Health Check
- Successful connection
- Connection failure handling

### Pagination
- Cursor-based pagination
- Next/prev page handling

---

## MCP Inspector Testing

```bash
# Build server
npm run build

# Start MCP Inspector
npm run inspect
```

### Test Tools in Inspector

| Tool | Test Input |
|------|------------|
| `plane_list_workspaces` | `{}` |
| `plane_list_projects` | `{}` |
| `plane_list_issues` | `{"project_id": "..."}` |
| `plane_create_issue` | `{"project_id": "...", "name": "Test", "priority": "high"}` |
| `plane_list_cycles` | `{"project_id": "..."}` |
| `plane_create_cycle` | `{"project_id": "...", "name": "Sprint 1", "start_date": "2024-01-01", "end_date": "2024-01-14"}` |
| `plane_list_states` | `{"project_id": "..."}` |
| `plane_search` | `{"query": "bug"}` |
| `plane_check_health` | `{}` |

---

## Connection Test

```bash
# Set environment variables
export PLANE_BASE_URL=https://your-plane-instance.com
export PLANE_API_KEY=your-api-key
export PLANE_WORKSPACE=your-workspace

# Run connection test
npm run test:connection
```

---

## Test Coverage

```bash
# Generate coverage report
npm run test:coverage

# View HTML report
open coverage/index.html
```

### Coverage Goals

| Component | Target |
|-----------|--------|
| Client | 90% |
| Tools | 80% |
| Utils | 85% |
| Overall | 85% |

---

## CI/CD Integration

### GitHub Actions

```yaml
name: Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"
      - run: npm ci
      - run: npm test
      - run: npm run test:coverage
```

---

*Updated: March 2026*
