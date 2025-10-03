"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appConfig = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.appConfig = {
    server: {
        port: parseInt(process.env['PORT'] || '3001', 10),
        host: process.env['HOST'] || 'localhost',
        nodeEnv: process.env['NODE_ENV'] || 'development',
    },
    supabase: {
        url: process.env['SUPABASE_URL'] || '',
        serviceRoleKey: process.env['SUPABASE_SERVICE_ROLE_KEY'] || '',
        anonKey: process.env['SUPABASE_ANON_KEY'] || '',
    },
    mcp: {
        serverName: 'scooter-diagnosis-mcp-server',
        version: '1.0.0',
        authToken: process.env['MCP_AUTH_TOKEN'] || '',
    },
    redis: {
        url: process.env['REDIS_URL'] || 'redis://localhost:6379',
        host: process.env['REDIS_HOST'] || 'localhost',
        port: parseInt(process.env['REDIS_PORT'] || '6379', 10),
        password: process.env['REDIS_PASSWORD'] || '',
        db: parseInt(process.env['REDIS_DB'] || '0', 10),
    },
    logging: {
        level: process.env['LOG_LEVEL'] || 'info',
        format: process.env['LOG_FORMAT'] || 'json',
        enableConsole: process.env['LOG_CONSOLE'] !== 'false',
        enableFile: process.env['LOG_FILE'] === 'true',
        filePath: process.env['LOG_FILE_PATH'] || './logs/mcp-server.log',
    },
    cache: {
        ttl: parseInt(process.env['CACHE_TTL'] || '300', 10),
        maxSize: parseInt(process.env['CACHE_MAX_SIZE'] || '1000', 10),
        enableRedis: process.env['CACHE_REDIS'] === 'true',
    },
    session: {
        timeout: parseInt(process.env['SESSION_TIMEOUT'] || '1800', 10),
        cleanupInterval: parseInt(process.env['SESSION_CLEANUP_INTERVAL'] || '300', 10),
    },
    database: {
        connectionTimeout: parseInt(process.env['DB_CONNECTION_TIMEOUT'] || '10000', 10),
        queryTimeout: parseInt(process.env['DB_QUERY_TIMEOUT'] || '30000', 10),
        maxConnections: parseInt(process.env['DB_MAX_CONNECTIONS'] || '10', 10),
    },
    security: {
        enableCors: process.env['ENABLE_CORS'] !== 'false',
        corsOrigin: process.env['CORS_ORIGIN'] || '*',
        enableHelmet: process.env['ENABLE_HELMET'] !== 'false',
        rateLimitWindow: parseInt(process.env['RATE_LIMIT_WINDOW'] || '900000', 10),
        rateLimitMax: parseInt(process.env['RATE_LIMIT_MAX'] || '100', 10),
    },
};
const requiredEnvVars = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
if (missingEnvVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}
exports.default = exports.appConfig;
//# sourceMappingURL=index.js.map