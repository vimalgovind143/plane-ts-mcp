#!/usr/bin/env node

/**
 * Test Connection Script
 * 
 * This script tests the connection to the Plane API
 * using the configured environment variables.
 */

import { PlaneClient } from "../src/client.js";

async function testConnection() {
  const config = {
    baseUrl: process.env.PLANE_BASE_URL || "https://api.plane.so",
    apiKey: process.env.PLANE_API_KEY!,
    workspaceSlug: process.env.PLANE_WORKSPACE!,
  };

  console.log("Testing Plane API connection...");
  console.log(`Base URL: ${config.baseUrl}`);
  console.log(`Workspace: ${config.workspaceSlug}`);
  console.log("");

  const client = new PlaneClient(config);

  try {
    // Test 1: List workspaces
    console.log("✓ Test 1: Listing workspaces...");
    const workspaces = await client.listWorkspaces();
    console.log(`  Found ${workspaces.results?.length || 0} workspaces`);

    // Test 2: List projects
    console.log("✓ Test 2: Listing projects...");
    const projects = await client.listProjects();
    console.log(`  Found ${projects.results?.length || 0} projects`);

    // Test 3: List issues (if projects exist)
    if (projects.results && projects.results.length > 0) {
      console.log("✓ Test 3: Listing issues...");
      const projectId = projects.results[0].id;
      const issues = await client.listIssues(projectId);
      console.log(`  Found ${issues.results?.length || 0} issues`);
    }

    console.log("");
    console.log("✅ All connection tests passed!");
    process.exit(0);
  } catch (error: any) {
    console.error("");
    console.error("❌ Connection test failed:");
    console.error(`  Error: ${error.message}`);
    console.error(`  Status: ${error.statusCode || "N/A"}`);
    process.exit(1);
  }
}

testConnection();
