#!/usr/bin/env node

import { toolLogger } from './utils/logger';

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

// Start the LINE Bot
async function main() {
  try {
    toolLogger.info('line_bot_startup', {
      version: '1.0.0',
      node_version: process.version,
      platform: process.platform,
      arch: process.arch,
    });

    // Initialize conversation cleanup interval
    const { conversationManager } = await import('./services/conversation-manager');
    
    setInterval(async () => {
      try {
        await conversationManager.cleanupExpiredConversations();
      } catch (error) {
        toolLogger.error('conversation_cleanup_interval_failed', {}, error as Error);
      }
    }, 5 * 60 * 1000); // Every 5 minutes

    toolLogger.info('line_bot_ready');
  } catch (error) {
    toolLogger.error('line_bot_startup_failed', {}, error as Error);
    process.exit(1);
  }
}

// Run the bot
main();

