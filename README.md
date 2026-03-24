# Plane MCP Server

**Model Context Protocol (MCP) server for integrating VSCode with Plane project management platform.**

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-AGPL--3.0-green.svg)
![Platform](https://img.shields.io/badge/platform-VSCode-lightgrey.svg)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Documentation](#documentation)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This MCP server enables seamless integration between VSCode and Plane, allowing you to:

- **Manage Issues** - Create, read, update, and delete work items directly from VSCode
- **View Projects** - List and navigate projects, cycles, and modules
- **Search** - Find issues, pages, and documentation across your workspace
- **Track Progress** - Monitor sprint cycles and project analytics
- **Collaborate** - View comments, members, and team activity

### Supported Plane Editions

| Edition | Support | Notes |
|---------|---------|-------|
| **Cloud** | ✅ Full | api.plane.so |
| **Community (Self-Hosted)** | ✅ Full | Your local instance |
| **Enterprise** | ✅ Full | All features included |

---

## ✨ Features

### Core Tools (43 Total)

#### Workspace & Project Tools
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_list_workspaces` | List all accessible workspaces | ✅ |
| `plane_list_projects` | List projects in a workspace | ✅ |
| `plane_get_project` | Get project details | ✅ |

#### Issue Management Tools
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_list_issues` | List issues with filters (priority, state, assignee, labels) | ✅ |
| `plane_get_issue` | Get issue details | ✅ |
| `plane_create_issue` | Create new issue with assignees, labels, cycle, dates | ❌ |
| `plane_update_issue` | Update issue properties | ❌ |
| `plane_delete_issue` | Delete issue | ❌ |
| `plane_list_sub_issues` | List child issues of a parent | ✅ |
| `plane_list_issue_activity` | View issue change history | ✅ |

#### Issue Links & Relations
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_list_issue_links` | List external links on an issue | ✅ |
| `plane_create_issue_link` | Add external link to issue | ❌ |
| `plane_delete_issue_link` | Remove external link | ❌ |
| `plane_list_issue_relations` | List related issues | ✅ |
| `plane_create_issue_relation` | Link issues (blocks, blocked_by, relates_to) | ❌ |

#### Cycle (Sprint) Tools
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_list_cycles` | List sprint cycles | ✅ |
| `plane_get_cycle` | Get cycle details | ✅ |
| `plane_create_cycle` | Create new cycle | ❌ |
| `plane_update_cycle` | Update cycle | ❌ |
| `plane_delete_cycle` | Delete cycle | ❌ |
| `plane_list_cycle_issues` | List issues in a cycle | ✅ |
| `plane_add_issues_to_cycle` | Add issues to cycle | ❌ |
| `plane_remove_issue_from_cycle` | Remove issue from cycle | ❌ |

#### Module (Epic) Tools
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_list_modules` | List modules | ✅ |
| `plane_get_module` | Get module details | ✅ |
| `plane_create_module` | Create new module | ❌ |
| `plane_update_module` | Update module | ❌ |
| `plane_delete_module` | Delete module | ❌ |
| `plane_list_module_issues` | List issues in a module | ✅ |
| `plane_add_issues_to_module` | Add issues to module | ❌ |
| `plane_remove_issue_from_module` | Remove issue from module | ❌ |

#### Page (Documentation) Tools
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_list_pages` | List documentation pages | ✅ |
| `plane_get_page` | Get page content | ✅ |
| `plane_create_page` | Create new page | ❌ |
| `plane_update_page` | Update page content | ❌ |
| `plane_delete_page` | Delete page | ❌ |

#### State & Label Tools
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_list_states` | List workflow states | ✅ |
| `plane_create_state` | Create new state | ❌ |
| `plane_list_labels` | List project labels | ✅ |
| `plane_create_label` | Create new label | ❌ |

#### Other Tools
| Tool | Description | Read-Only |
|------|-------------|-----------|
| `plane_search` | Search across resources | ✅ |
| `plane_list_members` | List workspace members | ✅ |
| `plane_list_comments` | Get issue comments | ✅ |
| `plane_add_comment` | Add comment to issue | ❌ |
| `plane_check_health` | Check Plane instance connectivity | ✅ |

### Advanced Features

- **Full CRUD Operations** - Create, read, update, delete for issues, cycles, modules, pages
- **Issue Assignments** - Assign issues to cycles and modules
- **Issue Relations** - Link related issues (blocks, blocked_by, relates_to, duplicate)
- **Sub-issues** - Parent-child issue relationships
- **Activity Tracking** - View issue change history
- **Pagination Support** - Handle large datasets efficiently
- **Filtering & Sorting** - Query by priority, state, assignee, labels, order_by
- **Error Handling** - Actionable error messages with recovery suggestions
- **Rate Limiting** - Built-in rate limit handling with exponential backoff
- **Self-Hosted Support** - SSL bypass for self-signed certificates
- **Health Check** - Verify connectivity to Plane instance

---

## 📦 Prerequisites

### Required Software

| Software | Version | Install Command |
|----------|---------|----------------|
| **Node.js** | 18.x or higher | `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -` |
| **npm** | 9.x or higher | Included with Node.js |
| **TypeScript** | 5.x or higher | `npm install -g typescript` |
| **VSCode** | 1.85.x or higher | [Download](https://code.visualstudio.com/) |
| **MCP Extension** | Latest | Install from VSCode Marketplace |

### Plane Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| **Plane Version** | v0.14.0 | v0.20.0+ |
| **API Access** | Enabled | Enabled |
| **Authentication** | API Key | API Key or OAuth |

### Getting Plane API Key

#### For Cloud Instance:
1. Visit [app.plane.so](https://app.plane.so)
2. Go to **Profile Settings** → **Personal Access Tokens**
3. Click **Create New Token**
4. Copy and save the token securely

#### For Self-Hosted Instance:
1. Log into your Plane instance (e.g., `http://localhost:8000`)
2. Go to **Profile Settings** → **Personal Access Tokens**
3. Click **Create New Token**
4. Copy and save the token securely

---

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Navigate to project
cd /a0/usr/workdir/plane-mcp

# Install dependencies
npm install

# Build the project
npm run build
```

### 2. Configure Environment

```bash
# Copy environment template
cp config/.env.example .env

# Edit with your values
nano .env
```

### 3. Configure VSCode

```bash
# Copy VSCode configuration
cp config/mcp.json.example .vscode/mcp.json

# Edit with your values
nano .vscode/mcp.json
```

### 4. Test Connection

```bash
# Test API connection
npm run test:connection

# Start MCP Inspector
npm run inspect
```

### 5. Use in VSCode

1. Open VSCode Command Palette (`Ctrl+Shift+P`)
2. Select **MCP: List Tools**
3. You should see `plane_*` tools listed
4. Try running `plane_list_projects`

---

## 📚 Documentation

| Document | Description | Path |
|----------|-------------|------|
| **Architecture** | System design and components | `docs/ARCHITECTURE.md` |
| **API Reference** | Plane API endpoints reference | `docs/API_REFERENCE.md` |
| **Development** | Development guide and patterns | `docs/DEVELOPMENT.md` |
| **Configuration** | Configuration options and examples | `docs/CONFIGURATION.md` |
| **Testing** | Testing strategy and evaluations | `docs/TESTING.md` |
| **Deployment** | Deployment guide and best practices | `docs/DEPLOYMENT.md` |
| **Troubleshooting** | Common issues and solutions | `docs/TROUBLESHOOTING.md` |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         VSCode Client                            │
│                    (MCP Extension v1.0+)                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ JSON-RPC 2.0
                              │ (stdio transport)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Plane MCP Server                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Tools     │  │  Resources  │  │      Prompts            │  │
│  │  Registry   │  │   Handler   │  │      Templates          │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    Plane API Client                          ││
│  │  • Authentication (API Key / OAuth)                          ││
│  │  • HTTP Requests (axios/fetch)                               ││
│  │  • Error Handling & Retry Logic                              ││
│  │  • Pagination & Rate Limiting                                ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS REST API
                              │ (JSON)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Plane Instance                            │
│  • Cloud: api.plane.so                                          │
│  • Self-Hosted: your-domain.com                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## ⚙️ Configuration

### Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PLANE_BASE_URL` | ✅ | Plane API base URL | `https://api.plane.so` |
| `PLANE_API_KEY` | ✅ | Personal Access Token | `pk_test_...` |
| `PLANE_WORKSPACE` | ✅ | Workspace slug | `my-team` |
| `LOG_LEVEL` | ❌ | Logging verbosity | `info`, `debug`, `error` |
| `REQUEST_TIMEOUT` | ❌ | HTTP timeout (ms) | `30000` |
| `MAX_RETRIES` | ❌ | Max retry attempts | `3` |

### VSCode Configuration

See `docs/CONFIGURATION.md` for detailed VSCode setup instructions.

---

## 💻 Development

### Project Structure

```
plane-mcp/
├── src/
│   ├── index.ts          # Server entry point
│   ├── server.ts         # MCP server setup
│   ├── client.ts         # Plane API client
│   ├── tools/            # Tool implementations
│   │   ├── workspaces.ts
│   │   ├── projects.ts
│   │   ├── issues.ts
│   │   ├── cycles.ts
│   │   ├── modules.ts
│   │   ├── pages.ts
│   │   └── search.ts
│   ├── types/            # TypeScript types
│   │   └── plane.ts
│   └── utils/            # Utilities
│       ├── errors.ts
│       ├── pagination.ts
│       └── logger.ts
├── tests/                # Test files
├── docs/                 # Documentation
├── config/               # Configuration templates
├── scripts/              # Build and utility scripts
├── package.json
├── tsconfig.json
└── .env.example
```

### Development Commands

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm run dev

# Run tests
npm test

# Run MCP Inspector
npm run inspect

# Lint code
npm run lint

# Format code
npm run format
```

---

## 🧪 Testing

### Test Commands

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/issues.test.ts

# Run MCP evaluation
npm run evaluate
```

### Evaluation Questions

The test suite includes 10+ evaluation questions covering:
- Workspace and project listing
- Issue CRUD operations
- Cycle and module management
- Search functionality
- Error handling scenarios

See `docs/TESTING.md` for complete testing guide.

---

## 📦 Deployment

### Deployment Options

| Option | Use Case | Transport |
|--------|----------|-----------|
| **Local (stdio)** | Desktop development | stdio |
| **Remote (HTTP)** | Team sharing, cloud | Streamable HTTP |
| **Docker** | Containerized deployment | stdio/HTTP |

### Deployment Guide

See `docs/DEPLOYMENT.md` for detailed deployment instructions.

---

## 🔧 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| **Connection refused** | Check PLANE_BASE_URL and network connectivity |
| **401 Unauthorized** | Verify API key is valid and not expired |
| **404 Not Found** | Check workspace slug and project IDs |
| **Rate limited** | Wait and retry, or increase rate limit in self-hosted |
| **Tools not showing** | Restart VSCode, check MCP extension logs |

### Debug Mode

```bash
# Enable debug logging
export LOG_LEVEL=debug
npm run dev

# View MCP logs in VSCode
# Output → MCP Server
```

See `docs/TROUBLESHOOTING.md` for comprehensive troubleshooting guide.

---

## 📄 License

This project is licensed under the AGPL-3.0 License.

---

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

---

## 📞 Support

- **Documentation**: See `docs/` folder
- **Issues**: Report bugs on GitHub
- **Discussions**: Join Plane community

---

*Generated: 2026-03-24 21:18:19*
