# Configuration Guide

Complete guide for configuring the Plane MCP Server.

---

## Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|----------|
| `PLANE_BASE_URL` | Plane API base URL | `https://api.plane.so` or `http://localhost:8000` |
| `PLANE_API_KEY` | Personal Access Token | `pk_test_abc123...` |
| `PLANE_WORKSPACE` | Workspace slug | `my-team` |

### Optional Variables

| Variable | Description | Default | Example |
|----------|-------------|---------|----------|
| `LOG_LEVEL` | Logging verbosity | `info` | `debug`, `info`, `warn`, `error` |
| `REQUEST_TIMEOUT` | HTTP request timeout (ms) | `30000` | `60000` |
| `MAX_RETRIES` | Max retry attempts | `3` | `5` |
| `NODE_ENV` | Node environment | `production` | `development`, `production` |
| `PLANE_REJECT_UNAUTHORIZED` | SSL certificate verification | `true` | `false` (for self-signed certs) |

---

## Environment File Setup

### Step 1: Create .env File

```bash
# Navigate to project
cd /a0/usr/workdir/plane-mcp

# Copy example
cp config/.env.example .env

# Edit with your values
nano .env
```

### Step 2: Configure Values

```bash
# .env file

# Plane API Configuration
PLANE_BASE_URL=https://api.plane.so
PLANE_API_KEY=your-personal-access-token-here
PLANE_WORKSPACE=your-workspace-slug

# Optional: Logging
LOG_LEVEL=info

# Optional: Performance
REQUEST_TIMEOUT=30000
MAX_RETRIES=3
```

### Step 3: Secure .env File

```bash
# Set restrictive permissions
chmod 600 .env

# Verify permissions
ls -la .env
# Should show: -rw------- 1 user user .env
```

---

## VSCode Configuration

### Workspace Configuration (.vscode/mcp.json)

Create `.vscode/mcp.json` in your workspace:

```json
{
  "mcpServers": {
    "plane": {
      "command": "node",
      "args": ["/a0/usr/workdir/plane-mcp/dist/index.js"],
      "env": {
        "PLANE_BASE_URL": "https://api.plane.so",
        "PLANE_API_KEY": "your-personal-access-token",
        "PLANE_WORKSPACE": "your-workspace-slug",
        "LOG_LEVEL": "info"
      }
    }
  }
}
```

### Global Configuration (~/.vscode/mcp.json)

For user-level configuration:

```json
{
  "mcpServers": {
    "plane": {
      "command": "npx",
      "args": ["-y", "plane-mcp-server"],
      "env": {
        "PLANE_BASE_URL": "https://api.plane.so",
        "PLANE_API_KEY": "your-personal-access-token",
        "PLANE_WORKSPACE": "your-workspace-slug"
      }
    }
  }
}
```

---

## Self-Hosted Configuration

### For Local Plane Instance

```bash
# .env for self-hosted
PLANE_BASE_URL=http://localhost:8000
PLANE_API_KEY=your-local-instance-token
PLANE_WORKSPACE=your-workspace-slug

# Allow self-signed SSL certificates (optional)
PLANE_REJECT_UNAUTHORIZED=false
```

### For Docker Deployment

```bash
# .env for Docker
PLANE_BASE_URL=http://plane-backend:8000
PLANE_API_KEY=your-token
PLANE_WORKSPACE=your-workspace-slug
```

### With Reverse Proxy (HTTPS)

```bash
# .env for HTTPS
PLANE_BASE_URL=https://plane.your-domain.com
PLANE_API_KEY=your-token
PLANE_WORKSPACE=your-workspace-slug
```

### With Self-Signed Certificates

If your self-hosted Plane instance uses self-signed SSL certificates, you'll need to disable certificate verification:

```bash
# .env for self-signed certs
PLANE_BASE_URL=https://plane.local
PLANE_API_KEY=your-token
PLANE_WORKSPACE=your-workspace-slug
PLANE_REJECT_UNAUTHORIZED=false
```

> ⚠️ **Security Warning:** Setting `PLANE_REJECT_UNAUTHORIZED=false` disables SSL certificate verification. Only use this for trusted internal networks.

---

## Configuration Examples

### Example 1: Cloud Instance (Default)

```bash
PLANE_BASE_URL=https://api.plane.so
PLANE_API_KEY=pk_live_abc123xyz789
PLANE_WORKSPACE=my-startup
LOG_LEVEL=info
REQUEST_TIMEOUT=30000
MAX_RETRIES=3
```

### Example 2: Local Development

```bash
PLANE_BASE_URL=http://localhost:8000
PLANE_API_KEY=pk_test_dev123
PLANE_WORKSPACE=development
LOG_LEVEL=debug
REQUEST_TIMEOUT=60000
MAX_RETRIES=5
```

### Example 3: Team Server (Remote HTTP)

```bash
PLANE_BASE_URL=https://plane.company.com
PLANE_API_KEY=pk_live_team456
PLANE_WORKSPACE=engineering
LOG_LEVEL=warn
REQUEST_TIMEOUT=45000
MAX_RETRIES=3
```

---

## Getting Your Configuration Values

### 1. Find Your Plane Instance URL

**Cloud:** `https://api.plane.so`

**Self-Hosted:**
- Check your deployment configuration
- Default: `http://localhost:8000`
- With domain: `https://plane.your-domain.com`

### 2. Get API Key

1. Log into Plane
2. Go to **Profile Settings** (click avatar → Settings)
3. Navigate to **Personal Access Tokens**
4. Click **Create New Token**
5. Name it (e.g., "MCP Server")
6. **Copy immediately** - won't show again!

### 3. Find Workspace Slug

1. Log into Plane
2. Look at the URL: `https://app.plane.so/workspaces/{slug}/...`
3. The slug is the part after `/workspaces/`

Example:
- URL: `https://app.plane.so/workspaces/my-team/projects`
- Slug: `my-team`

---

## Testing Configuration

### Test Connection

```bash
# Using curl
curl -X GET "$PLANE_BASE_URL/api/v1/workspaces/" \
  -H "X-API-Key: $PLANE_API_KEY" \
  -H "Content-Type: application/json"

# Expected: JSON array of workspaces
```

### Test with Node

```bash
# Create test script
cat > test-config.js << EOF
import fetch from "node-fetch";

const config = {
  baseUrl: process.env.PLANE_BASE_URL,
  apiKey: process.env.PLANE_API_KEY,
};

async function test() {
  try {
    const response = await fetch(`${config.baseUrl}/api/v1/workspaces/`, {
      headers: {
        "X-API-Key": config.apiKey,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log("✓ Connection successful!");
    console.log("Workspaces:", data.results?.length || data.length || "N/A");
  } catch (error) {
    console.error("✗ Connection failed:", error.message);
  }
}

test();
EOF

# Run test
node test-config.js
```

### Test MCP Server

```bash
# Build server
npm run build

# Test with MCP Inspector
npm run inspect

# In another terminal, call tools
```

---

## Troubleshooting Configuration

### Issue: "Missing environment variables"

**Solution:**
```bash
# Check .env file exists
ls -la .env

# Verify variables are set
env | grep PLANE

# Reload environment
source .env
```

### Issue: "401 Unauthorized"

**Causes:**
- Invalid API key
- Expired token
- Wrong base URL

**Solution:**
```bash
# Regenerate API key in Plane settings
# Update .env file
PLANE_API_KEY=new-token-here
```

### Issue: "Connection refused"

**Causes:**
- Wrong base URL
- Plane instance not running
- Network/firewall issues

**Solution:**
```bash
# Test connectivity
curl -I $PLANE_BASE_URL

# For self-hosted, check instance is running
docker ps | grep plane

# Check firewall rules
sudo ufw status
```

### Issue: "Workspace not found"

**Causes:**
- Wrong workspace slug
- No access to workspace

**Solution:**
```bash
# List available workspaces
curl -X GET "$PLANE_BASE_URL/api/v1/workspaces/" \
  -H "X-API-Key: $PLANE_API_KEY"

# Use correct slug from response
```

---

## Security Best Practices

### 1. Protect API Keys

```bash
# Never commit .env to git
echo ".env" >> .gitignore

# Set restrictive permissions
chmod 600 .env

# Use separate keys for dev/prod
```

### 2. Use Environment-Specific Keys

```bash
# Development
.env.development:
PLANE_API_KEY=pk_test_dev123

# Production
.env.production:
PLANE_API_KEY=pk_live_prod456
```

### 3. Rotate Keys Periodically

```bash
# Schedule key rotation every 90 days
# 1. Create new key in Plane
# 2. Update .env
# 3. Test connection
# 4. Delete old key
```

### 4. Limit Network Access

```bash
# For self-hosted, restrict API access
# Firewall rule: allow only from MCP server IP
sudo ufw allow from 10.0.0.0/24 to any port 8000
```

---

## Configuration Templates

### Template: .env.example

```bash
# Plane MCP Server Configuration
# Copy this file to .env and fill in your values

# Required: Plane API Configuration
PLANE_BASE_URL=https://api.plane.so
PLANE_API_KEY=your-personal-access-token-here
PLANE_WORKSPACE=your-workspace-slug

# Optional: Logging (debug, info, warn, error)
LOG_LEVEL=info

# Optional: Performance
REQUEST_TIMEOUT=30000
MAX_RETRIES=3

# Optional: Environment
NODE_ENV=production
```

### Template: .vscode/mcp.json

```json
{
  "mcpServers": {
    "plane": {
      "command": "node",
      "args": ["${workspaceFolder}/dist/index.js"],
      "env": {
        "PLANE_BASE_URL": "https://api.plane.so",
        "PLANE_API_KEY": "${env:PLANE_API_KEY}",
        "PLANE_WORKSPACE": "${env:PLANE_WORKSPACE}",
        "LOG_LEVEL": "info"
      }
    }
  }
}
```

---

*Generated: 2026-03-24 21:22:26*
