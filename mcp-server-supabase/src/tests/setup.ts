import { jest } from '@jest/globals';

// Mock environment variables
process.env['SUPABASE_URL'] = 'https://test.supabase.co';
process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'test-service-role-key';
process.env['SUPABASE_ANON_KEY'] = 'test-anon-key';
process.env['MCP_AUTH_TOKEN'] = 'test-auth-token';
process.env['NODE_ENV'] = 'test';
process.env['LOG_LEVEL'] = 'error';

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Mock process.exit to prevent actual exit during tests
const originalExit = process.exit;
process.exit = jest.fn() as any;

// Restore process.exit after tests
afterAll(() => {
  process.exit = originalExit;
});
