# Deployment Guide

Deploy the Plane MCP Server in various environments.

---

## Deployment Options

| Option | Use Case | Transport | Complexity |
|--------|----------|-----------|------------|
| **Local (stdio)** | Desktop development | stdio | Low |
| **Remote (HTTP)** | Team sharing | Streamable HTTP | Medium |
| **Docker** | Containerized deployment | stdio/HTTP | Medium |
| **Cloud (Vercel/AWS)** | Production deployment | HTTP | High |

---

## Option 1: Local Deployment (stdio)

### Best For
- Individual developers
- Desktop VSCode usage
- Development and testing

### Steps

```bash
# 1. Navigate to project
cd /a0/usr/workdir/plane-mcp

# 2. Install dependencies
npm install

# 3. Build
npm run build

# 4. Configure environment
cp config/.env.example .env
nano .env

# 5. Configure VSCode
cp config/mcp.json.example .vscode/mcp.json
nano .vscode/mcp.json

# 6. Test connection
npm run test:connection

# 7. Use in VSCode
# Open MCP panel and verify tools are listed
```

### VSCode Configuration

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

---

## Option 2: Remote Deployment (Streamable HTTP)

### Best For
- Team sharing
- Remote development
- Centralized MCP server

### Prerequisites

- Node.js 18+
- Public domain or tunnel (ngrok)
- SSL certificate (recommended)

### Steps

```bash
# 1. Install dependencies
npm install @modelcontextprotocol/sdk@latest

# 2. Create HTTP server
mkdir -p src/transports
cat > src/transports/http.ts << EOF
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { PlaneClient } from "../client.js";
import { registerTools } from "../server.js";

const app = express();
app.use(express.json());

const server = new Server(
  { name: "plane-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const client = new PlaneClient({
  baseUrl: process.env.PLANE_BASE_URL || "https://api.plane.so",
  apiKey: process.env.PLANE_API_KEY!,
  workspaceSlug: process.env.PLANE_WORKSPACE!,
});

registerTools(server, client);

const transport = new StreamableHTTPServerTransport({
  sessionIdGenerator: () => crypto.randomUUID(),
});

await server.connect(transport);

app.post("/mcp", async (req, res) => {
  await transport.handleRequest(req, res, req.body);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(\`Plane MCP Server running on port \${PORT}\`);
});
EOF

# 3. Install express
npm install express
npm install -D @types/express

# 4. Build
npm run build

# 5. Run
node dist/transports/http.js
```

### VSCode Configuration (Remote)

```json
{
  "mcpServers": {
    "plane": {
      "url": "https://mcp.your-domain.com/mcp",
      "env": {
        "AUTH_TOKEN": "your-auth-token"
      }
    }
  }
}
```

---

## Option 3: Docker Deployment

### Best For
- Consistent environments
- Kubernetes deployment
- CI/CD pipelines

### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### docker-compose.yml

```yaml
version: "3.8"

services:
  plane-mcp:
    build: .
    environment:
      - PLANE_BASE_URL=http://plane-backend:8000
      - PLANE_API_KEY=\${PLANE_API_KEY}
      - PLANE_WORKSPACE=\${PLANE_WORKSPACE}
      - LOG_LEVEL=info
    volumes:
      - ./logs:/app/logs
    networks:
      - plane-network
    restart: unless-stopped

networks:
  plane-network:
    driver: bridge
```

### Build and Run

```bash
# Build image
docker build -t plane-mcp-server .

# Run container
docker run -d \
  --name plane-mcp \
  -e PLANE_BASE_URL=http://plane:8000 \
  -e PLANE_API_KEY=your-key \
  -e PLANE_WORKSPACE=your-workspace \
  -p 3000:3000 \
  plane-mcp-server

# Or with docker-compose
docker-compose up -d
```

---

## Option 4: Cloud Deployment (Vercel)

### Best For
- Production deployment
- Auto-scaling
- Managed infrastructure

### Steps

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Create vercel.json
cat > vercel.json << EOF
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/mcp",
      "dest": "/dist/transports/http.js"
    }
  ],
  "env": {
    "PLANE_BASE_URL": "https://api.plane.so",
    "NODE_ENV": "production"
  }
}
EOF

# 3. Deploy
vercel --prod

# 4. Set environment variables in Vercel dashboard
# PLANE_API_KEY, PLANE_WORKSPACE
```

---

## Production Checklist

### Security

- [ ] API keys stored in environment variables
- [ ] .env file not committed to git
- [ ] HTTPS enabled for remote deployment
- [ ] Firewall rules configured
- [ ] Rate limiting enabled
- [ ] Logging configured (no sensitive data)

### Performance

- [ ] Request timeout configured
- [ ] Retry logic tested
- [ ] Connection pooling enabled
- [ ] Memory usage monitored
- [ ] CPU usage monitored

### Monitoring

- [ ] Health check endpoint added
- [ ] Error tracking configured (Sentry)
- [ ] Metrics collection enabled
- [ ] Alert rules configured
- [ ] Log aggregation setup

### Backup

- [ ] Configuration backed up
- [ ] Environment variables documented
- [ ] Deployment scripts versioned
- [ ] Rollback procedure tested

---

## Health Check

### Add Health Endpoint

```typescript
// For HTTP transport
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});
```

### Test Health

```bash
curl https://mcp.your-domain.com/health

# Expected:
# {"status":"healthy","timestamp":"...","version":"1.0.0"}
```

---

## Rollback Procedure

### Docker

```bash
# List previous containers
docker ps -a

# Stop current
docker stop plane-mcp

# Start previous version
docker start plane-mcp-v0.9.0
```

### Vercel

```bash
# List deployments
vercel ls

# Rollback to previous
vercel rollback <deployment-id>
```

---

## Scaling Considerations

### Horizontal Scaling

- Use Streamable HTTP transport
- Implement session management
- Add load balancer
- Use shared cache (Redis)

### Vertical Scaling

- Increase Node.js memory limit
- Optimize database queries
- Enable compression
- Use CDN for static assets

---

*Generated: 2026-03-24 21:23:29*
