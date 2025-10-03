#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const logger_1 = require("./utils/logger");
const mcp_server_1 = __importDefault(require("./mcp-server"));
process.on('uncaughtException', (error) => {
    logger_1.toolLogger.error('uncaught_exception', {}, error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    logger_1.toolLogger.error('unhandled_rejection', {
        reason: String(reason),
        promise: String(promise),
    });
    process.exit(1);
});
async function main() {
    try {
        logger_1.toolLogger.info('mcp_server_startup', {
            version: '1.0.0',
            node_version: process.version,
            platform: process.platform,
            arch: process.arch,
        });
        await mcp_server_1.default.start();
    }
    catch (error) {
        logger_1.toolLogger.error('mcp_server_startup_failed', {}, error);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map