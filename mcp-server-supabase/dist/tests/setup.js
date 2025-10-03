"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
process.env['SUPABASE_URL'] = 'https://test.supabase.co';
process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'test-service-role-key';
process.env['SUPABASE_ANON_KEY'] = 'test-anon-key';
process.env['MCP_AUTH_TOKEN'] = 'test-auth-token';
process.env['NODE_ENV'] = 'test';
process.env['LOG_LEVEL'] = 'error';
global.console = {
    ...console,
    log: globals_1.jest.fn(),
    debug: globals_1.jest.fn(),
    info: globals_1.jest.fn(),
    warn: globals_1.jest.fn(),
    error: globals_1.jest.fn(),
};
const originalExit = process.exit;
process.exit = globals_1.jest.fn();
afterAll(() => {
    process.exit = originalExit;
});
//# sourceMappingURL=setup.js.map