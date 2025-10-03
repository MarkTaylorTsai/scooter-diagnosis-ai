// Jest setup file
import 'dotenv/config';

// Mock environment variables for testing
process.env['NODE_ENV'] = 'test';
process.env['SUPABASE_URL'] = 'https://test.supabase.co';
process.env['SUPABASE_ANON_KEY'] = 'test_anon_key';
process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'test_service_role_key';
process.env['MCP_AUTH_TOKEN'] = 'test_mcp_auth_token';
process.env['PORT'] = '3001';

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
