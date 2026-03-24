#!/usr/bin/env node

/**
 * Plane MCP Server - Main Entry Point
 * 
 * This is the entry point for the Plane MCP server.
 * It initializes the MCP server with stdio transport and registers all tools.
 */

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

    // Parse self-hosted SSL configuration
    // Set to "false" to allow self-signed certificates
    const rejectUnauthorized = process.env.PLANE_REJECT_UNAUTHORIZED !== "false";

    // Create Plane API client
    const client = new PlaneClient({
      baseUrl,
      apiKey,
      workspaceSlug,
      timeout: parseInt(process.env.REQUEST_TIMEOUT || "30000"),
      maxRetries: parseInt(process.env.MAX_RETRIES || "3"),
      rejectUnauthorized,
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

    // Start server with stdio transport
    const transport = new StdioServerTransport();
    await server.connect(transport);

    logger.info("Plane MCP Server running on stdio");
    logger.info(`Connected to: ${baseUrl}`);
    logger.info(`Workspace: ${workspaceSlug}`);
    if (!rejectUnauthorized) {
      logger.warn("SSL certificate verification is disabled (self-hosted mode)");
    }

  } catch (error) {
    logger.error("Fatal error starting server", error);
    process.exit(1);
  }
}

main();
