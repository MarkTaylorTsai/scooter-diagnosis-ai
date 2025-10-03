#!/usr/bin/env node

import { toolLogger } from './utils/logger';
import server from './mcp-server';

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  toolLogger.error('uncaught_exception', {}, error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  toolLogger.error('unhandled_rejection', {
    reason: String(reason),
    promise: String(promise),
  });
  process.exit(1);
});

// Start the MCP server
async function main() {
  try {
    toolLogger.info('mcp_server_startup', {
      version: '1.0.0',
      node_version: process.version,
      platform: process.platform,
      arch: process.arch,
    });

    await server.start();
  } catch (error) {
    toolLogger.error('mcp_server_startup_failed', {}, error as Error);
    process.exit(1);
  }
}

// Run the server
main();
