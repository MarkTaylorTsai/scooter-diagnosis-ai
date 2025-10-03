import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const appConfig = {
  // Server configuration
  server: {
    port: parseInt(process.env['PORT'] || '3000', 10),
    host: process.env['HOST'] || 'localhost',
    nodeEnv: process.env['NODE_ENV'] || 'development',
  },

  // LINE Bot configuration
  line: {
    channelAccessToken: process.env['LINE_CHANNEL_ACCESS_TOKEN'] || '',
    channelSecret: process.env['LINE_CHANNEL_SECRET'] || '',
    webhookUrl: process.env['LINE_WEBHOOK_URL'] || '',
  },

  // OpenAI configuration
  openai: {
    apiKey: process.env['OPENAI_API_KEY'] || '',
    model: process.env['OPENAI_MODEL'] || 'gpt-4',
    maxTokens: parseInt(process.env['OPENAI_MAX_TOKENS'] || '1000', 10),
    temperature: parseFloat(process.env['OPENAI_TEMPERATURE'] || '0.1'),
  },

  // MCP Server configuration
  mcp: {
    serverUrl: process.env['MCP_SERVER_URL'] || 'http://localhost:3001',
    authToken: process.env['MCP_AUTH_TOKEN'] || '',
    timeout: parseInt(process.env['MCP_TIMEOUT'] || '30000', 10),
  },

  // Logging configuration
  logging: {
    level: process.env['LOG_LEVEL'] || 'info',
    format: process.env['LOG_FORMAT'] || 'json',
    enableConsole: process.env['LOG_CONSOLE'] !== 'false',
    enableFile: process.env['LOG_FILE'] === 'true',
    filePath: process.env['LOG_FILE_PATH'] || './logs/line-bot.log',
  },

  // Conversation configuration
  conversation: {
    timeout: parseInt(process.env['CONVERSATION_TIMEOUT'] || '1800', 10), // 30 minutes
    maxAnswers: parseInt(process.env['CONVERSATION_MAX_ANSWERS'] || '10', 10),
    cleanupInterval: parseInt(process.env['CONVERSATION_CLEANUP_INTERVAL'] || '300', 10), // 5 minutes
  },

  // Security configuration
  security: {
    enableSignatureValidation: process.env['ENABLE_SIGNATURE_VALIDATION'] !== 'false',
    enableRateLimiting: process.env['ENABLE_RATE_LIMITING'] !== 'false',
    rateLimitWindow: parseInt(process.env['RATE_LIMIT_WINDOW'] || '900000', 10), // 15 minutes
    rateLimitMax: parseInt(process.env['RATE_LIMIT_MAX'] || '100', 10),
  },

  // Vercel configuration
  vercel: {
    region: process.env['VERCEL_REGION'] || 'us-east-1',
    environment: process.env['VERCEL_ENV'] || 'development',
  },
};

// Validate required environment variables
const requiredEnvVars = [
  'LINE_CHANNEL_ACCESS_TOKEN',
  'LINE_CHANNEL_SECRET',
  'OPENAI_API_KEY',
  'MCP_SERVER_URL',
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

export default appConfig;