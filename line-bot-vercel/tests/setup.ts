// Jest setup file
import 'dotenv/config';

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test_channel_access_token';
process.env.LINE_CHANNEL_SECRET = 'test_channel_secret';
process.env.OPENAI_API_KEY = 'test_openai_api_key';
process.env.MCP_SERVER_URL = 'http://localhost:3001';
process.env.MCP_AUTH_TOKEN = 'test_mcp_auth_token';

// Global test timeout
jest.setTimeout(10000);

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
