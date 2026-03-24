# Troubleshooting Guide

Common issues and solutions for the Plane MCP Server.

---

## Quick Reference

| Symptom | Likely Cause | Solution |
|---------|--------------|----------|
| "Tools not showing" | MCP config error | Check .vscode/mcp.json |
| "401 Unauthorized" | Invalid API key | Regenerate token |
| "Connection refused" | Wrong URL or instance down | Check PLANE_BASE_URL |
| "Workspace not found" | Wrong slug | Verify workspace slug |
| "Rate limited" | Too many requests | Wait and retry |
| "Timeout" | Network or slow instance | Increase REQUEST_TIMEOUT |

---

## Issue: Tools Not Showing in VSCode

### Symptoms
- MCP extension installed but no `plane_*` tools visible
- "MCP: List Tools" shows empty or other servers only

### Causes & Solutions

#### 1. MCP Configuration Error

**Check:**
```bash
# Verify .vscode/mcp.json exists
ls -la .vscode/mcp.json

# Check JSON syntax
cat .vscode/mcp.json | python -m json.tool
```

**Fix:**
```json
{
  "mcpServers": {
    "plane": {
      "command": "node",
      "args": ["/a0/usr/workdir/plane-mcp/dist/index.js"],
      "env": {
        "PLANE_BASE_URL": "https://api.plane.so",
        "PLANE_API_KEY": "your-key",
        "PLANE_WORKSPACE": "your-workspace"
      }
    }
  }
}
```

#### 2. Server Not Building

**Check:**
```bash
cd /a0/usr/workdir/plane-mcp
npm run build
```

**Fix:**
```bash
# Rebuild
npm run build

# Check for TypeScript errors
npx tsc --noEmit
```

#### 3. VSCode Extension Not Reloaded

**Fix:**
1. Open Command Palette (`Ctrl+Shift+P`)
2. Run "Developer: Reload Window"
3. Or restart VSCode completely

#### 4. MCP Extension Not Installed

**Fix:**
1. Open Extensions (`Ctrl+Shift+X`)
2. Search for "MCP" or "Model Context Protocol"
3. Install the extension
4. Reload VSCode

---

## Issue: 401 Unauthorized

### Symptoms
- Error: "Invalid API key"
- Error: "Unauthorized access"
- HTTP 401 response

### Causes & Solutions

#### 1. Invalid API Key

**Check:**
```bash
curl -X GET "$PLANE_BASE_URL/api/v1/workspaces/" \
  -H "X-API-Key: $PLANE_API_KEY"
```

**Fix:**
1. Log into Plane
2. Go to Profile Settings → Personal Access Tokens
3. Create new token
4. Update .env file:
   ```bash
   PLANE_API_KEY=new-token-here
   ```

#### 2. Expired Token

**Fix:**
- Tokens don't expire automatically, but may be revoked
- Generate new token and update configuration

#### 3. Wrong Environment Variable

**Check:**
```bash
# Verify env vars are loaded
env | grep PLANE
```

**Fix:**
```bash
# Reload .env
source .env

# Or restart VSCode
```

---

## Issue: Connection Refused

### Symptoms
- Error: "Connection refused"
- Error: "ECONNREFUSED"
- Error: "Failed to fetch"

### Causes & Solutions

#### 1. Wrong Base URL

**Check:**
```bash
echo $PLANE_BASE_URL
```

**Fix:**
```bash
# Cloud instance
PLANE_BASE_URL=https://api.plane.so

# Self-hosted local
PLANE_BASE_URL=http://localhost:8000

# Self-hosted domain
PLANE_BASE_URL=https://plane.your-domain.com
```

#### 2. Plane Instance Not Running

**Check:**
```bash
# For self-hosted
docker ps | grep plane

# Or test connectivity
curl -I $PLANE_BASE_URL
```

**Fix:**
```bash
# Start Plane instance
docker-compose up -d

# Or check service status
systemctl status plane
```

#### 3. Firewall Blocking

**Check:**
```bash
# Check firewall rules
sudo ufw status

# Test port
telnet $PLANE_BASE_URL 443
```

**Fix:**
```bash
# Allow traffic
sudo ufw allow out 443/tcp
sudo ufw allow out 8000/tcp
```

---

## Issue: Workspace Not Found

### Symptoms
- Error: "Workspace not found"
- Error: "404 Not Found"
- Empty project list

### Causes & Solutions

#### 1. Wrong Workspace Slug

**Check:**
```bash
# List available workspaces
curl -X GET "$PLANE_BASE_URL/api/v1/workspaces/" \
  -H "X-API-Key: $PLANE_API_KEY"
```

**Fix:**
1. Log into Plane
2. Look at URL: `.../workspaces/{slug}/...`
3. Update .env:
   ```bash
   PLANE_WORKSPACE=correct-slug
   ```

#### 2. No Access to Workspace

**Check:**
- Verify you're a member of the workspace
- Check workspace permissions

**Fix:**
- Ask workspace admin to add you as member
- Use a workspace you have access to

---

## Issue: Rate Limited

### Symptoms
- Error: "Rate limit exceeded"
- HTTP 429 response
- Retry-After header present

### Causes & Solutions

#### 1. Too Many Requests

**Fix:**
- Wait for retry period (check Retry-After header)
- Reduce request frequency
- Implement caching in your workflow

#### 2. Low Rate Limit (Self-Hosted)

**Fix:**
```bash
# For self-hosted, increase rate limit in Plane settings
# Settings → API → Rate Limits
```

#### 3. Configure Retry in MCP

**Fix:**
```bash
# Increase max retries in .env
MAX_RETRIES=5

# Increase timeout
REQUEST_TIMEOUT=60000
```

---

## Issue: Timeout Errors

### Symptoms
- Error: "Request timeout"
- Error: "ETIMEDOUT"
- Long delays before error

### Causes & Solutions

#### 1. Slow Network

**Fix:**
```bash
# Increase timeout in .env
REQUEST_TIMEOUT=60000
```

#### 2. Large Response

**Fix:**
- Use pagination with smaller page sizes
- Filter results to reduce data
- Use specific fields instead of full objects

#### 3. Server Overload

**Check:**
```bash
# Check Plane instance health
curl $PLANE_BASE_URL/health
```

**Fix:**
- Wait for server to recover
- Contact instance administrator
- Retry with exponential backoff

---

## Issue: Build Errors

### Symptoms
- TypeScript compilation fails
- "Cannot find module" errors
- Type errors

### Causes & Solutions

#### 1. Missing Dependencies

**Fix:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### 2. TypeScript Version Mismatch

**Fix:**
```bash
# Update TypeScript
npm install -D typescript@latest

# Or use specific version
npm install -D typescript@5.3.0
```

#### 3. Missing Type Definitions

**Fix:**
```bash
# Install missing types
npm install -D @types/node @types/node-fetch
```

---

## Issue: Runtime Errors

### Symptoms
- Server crashes on start
- "Cannot find module" at runtime
- Environment variable errors

### Causes & Solutions

#### 1. Missing Environment Variables

**Error:** "Missing required environment variables"

**Fix:**
```bash
# Check .env file exists
ls -la .env

# Verify all required vars
grep PLANE .env
```

#### 2. Module Not Found

**Error:** "Cannot find module './client'"

**Fix:**
```bash
# Rebuild project
npm run build

# Check dist/ directory
ls -la dist/
```

#### 3. Permission Denied

**Error:** "EACCES: permission denied"

**Fix:**
```bash
# Fix permissions
chmod +x dist/index.js

# Or run with proper user
sudo -u nodejs node dist/index.js
```

---

## Debug Mode

### Enable Verbose Logging

```bash
# Set debug log level
export LOG_LEVEL=debug

# Or in .env
LOG_LEVEL=debug

# Restart server
npm run dev
```

### View Logs

```bash
# Console output (development)
npm run dev

# Log files (production)
tail -f plane-mcp-combined.log
tail -f plane-mcp-error.log

# VSCode Output panel
# View → Output → MCP Server
```

### Debug with MCP Inspector

```bash
# Build first
npm run build

# Start inspector
npm run inspect

# In another terminal, test tools
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

---

## Common Error Messages

### "Invalid API key provided"

**Meaning:** API key is wrong or malformed

**Solution:**
1. Regenerate API key in Plane
2. Update .env file
3. Restart VSCode

### "Resource not found"

**Meaning:** Requested resource (project, issue, etc.) doesn't exist

**Solution:**
1. Verify ID is correct
2. Check you have access to resource
3. List resources to find correct ID

### "Method not allowed"

**Meaning:** HTTP method not supported for endpoint

**Solution:**
- This is a server bug, report to maintainer

### "Internal server error"

**Meaning:** Plane API encountered an error

**Solution:**
1. Check Plane instance health
2. Retry after a few seconds
3. Contact Plane administrator if persistent

---

## Getting Help

### Resources

| Resource | URL |
|----------|-----|
| **Plane Docs** | https://docs.plane.so |
| **Plane API Docs** | https://developers.plane.so |
| **MCP Protocol** | https://modelcontextprotocol.io |
| **GitHub Issues** | Report bugs here |

### Information to Include

When reporting issues, include:

1. **Environment:**
   - Node.js version: `node --version`
   - npm version: `npm --version`
   - Plane version: Check in Plane UI

2. **Configuration:**
   - PLANE_BASE_URL (redact key)
   - Transport type (stdio/HTTP)
   - Deployment type (local/Docker/cloud)

3. **Error Details:**
   - Full error message
   - Stack trace
   - Steps to reproduce

4. **Logs:**
   - MCP server logs
   - VSCode Output panel
   - Plane instance logs (if self-hosted)

---

*Generated: 2026-03-24 21:24:24*
