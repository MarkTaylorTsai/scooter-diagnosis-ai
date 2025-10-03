# MCP Client Configuration Guide

This guide provides comprehensive instructions for configuring MCP (Model Context Protocol) clients to work with the LINE Scooter Diagnosis Bot system.

## 🎯 Overview

The MCP client configuration enables AI assistants and applications to interact with the scooter diagnosis system through a standardized protocol. This guide covers setup, authentication, tool usage, and best practices.

## 🔧 Basic Configuration

### 1. Client Setup

#### Node.js Client

```typescript
import { MCPClient } from "@modelcontextprotocol/sdk";

const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  timeout: 30000,
  retries: 3,
});
```

#### Python Client

```python
from mcp_client import MCPClient

client = MCPClient(
    server_url='https://your-mcp-server.com',
    auth_token='your-auth-token',
    timeout=30,
    retries=3
)
```

#### JavaScript Client

```javascript
import { MCPClient } from "@modelcontextprotocol/sdk";

const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  timeout: 30000,
  retries: 3,
});
```

### 2. Authentication

#### Bearer Token Authentication

```typescript
const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  headers: {
    Authorization: "Bearer your-auth-token",
    "Content-Type": "application/json",
  },
});
```

#### API Key Authentication

```typescript
const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  headers: {
    "X-API-Key": "your-api-key",
    "Content-Type": "application/json",
  },
});
```

### 3. Connection Configuration

#### Basic Configuration

```typescript
const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  timeout: 30000,
  retries: 3,
  retryDelay: 1000,
  keepAlive: true,
});
```

#### Advanced Configuration

```typescript
const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  timeout: 30000,
  retries: 3,
  retryDelay: 1000,
  keepAlive: true,
  connectionPool: {
    min: 2,
    max: 10,
    idleTimeout: 30000,
  },
  circuitBreaker: {
    threshold: 5,
    timeout: 60000,
    resetTimeout: 30000,
  },
});
```

## 🛠️ Tool Usage

### 1. Symptom Search

#### Basic Symptom Search

```typescript
const symptoms = await client.callTool("symptom_search", {
  query: "engine won't start",
  language: "en",
  limit: 5,
});

console.log(symptoms);
// Output: Array of symptom objects
```

#### Advanced Symptom Search

```typescript
const symptoms = await client.callTool("symptom_search", {
  query: "my scooter won't start when I turn the key",
  language: "en",
  limit: 10,
  category: "engine",
  severity: 3,
});

console.log(symptoms);
```

### 2. Cause Lookup

#### Basic Cause Lookup

```typescript
const causes = await client.callTool("cause_lookup", {
  symptom_id: "symptom-123",
  limit: 5,
});

console.log(causes);
// Output: Array of cause objects with probabilities
```

#### Advanced Cause Lookup with Evidence

```typescript
const causes = await client.callTool("cause_lookup", {
  symptom_id: "symptom-123",
  evidence: [
    {
      question_id: "question-456",
      answer_key: "clicking",
    },
  ],
  limit: 5,
});

console.log(causes);
```

### 3. Question Selection

#### Get Next Question

```typescript
const question = await client.callTool("get_next_question", {
  symptom_id: "symptom-123",
  causes: ["cause-456", "cause-789"],
  context: {
    previousAnswers: [
      {
        question_id: "question-111",
        answer_key: "yes",
      },
    ],
  },
});

console.log(question);
```

#### Get Question Answers

```typescript
const answers = await client.callTool("get_answers", {
  question_id: "question-456",
});

console.log(answers);
// Output: Array of answer options
```

### 4. Resolution Retrieval

#### Get Resolution

```typescript
const resolution = await client.callTool("get_resolution", {
  cause_id: "cause-456",
});

console.log(resolution);
// Output: Resolution object with steps and costs
```

#### Get Resolution with Cost Breakdown

```typescript
const resolution = await client.callTool("get_resolution", {
  cause_id: "cause-456",
  includeCosts: true,
  currency: "USD",
});

console.log(resolution);
```

### 5. Session Management

#### Create Session

```typescript
const session = await client.callTool("create_session", {
  user_id: "user-123",
  channel: "LINE",
  initial_text: "My scooter won't start",
});

console.log(session);
// Output: Session object with ID and metadata
```

#### Log Session Event

```typescript
await client.callTool("log_session_event", {
  session_id: "session-123",
  event_type: "symptom_selected",
  payload: {
    symptom_id: "symptom-456",
    confidence: 0.9,
  },
});
```

#### Close Session

```typescript
await client.callTool("close_session", {
  session_id: "session-123",
  final_data: {
    resolution_id: "resolution-789",
    user_satisfied: true,
  },
});
```

## 🔄 Error Handling

### 1. Basic Error Handling

```typescript
try {
  const symptoms = await client.callTool("symptom_search", {
    query: "engine won't start",
  });
  console.log(symptoms);
} catch (error) {
  console.error("Error calling symptom_search:", error.message);

  if (error.code === "AUTHENTICATION_FAILED") {
    // Handle authentication error
    console.log("Please check your authentication token");
  } else if (error.code === "RATE_LIMIT_EXCEEDED") {
    // Handle rate limit error
    console.log("Rate limit exceeded, please wait");
  } else if (error.code === "SERVER_ERROR") {
    // Handle server error
    console.log("Server error, please try again later");
  }
}
```

### 2. Advanced Error Handling

```typescript
class MCPClientWrapper {
  constructor(client) {
    this.client = client;
    this.retryCount = 0;
    this.maxRetries = 3;
  }

  async callToolWithRetry(toolName, params) {
    try {
      return await this.client.callTool(toolName, params);
    } catch (error) {
      if (this.retryCount < this.maxRetries && this.isRetryableError(error)) {
        this.retryCount++;
        await this.delay(1000 * this.retryCount);
        return this.callToolWithRetry(toolName, params);
      }
      throw error;
    }
  }

  isRetryableError(error) {
    return (
      error.code === "NETWORK_ERROR" ||
      error.code === "TIMEOUT" ||
      error.code === "SERVER_ERROR"
    );
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
```

## 📊 Monitoring and Logging

### 1. Basic Logging

```typescript
const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  logger: {
    level: "info",
    format: "json",
  },
});
```

### 2. Advanced Logging

```typescript
import { Logger } from "winston";

const logger = new Logger({
  level: "info",
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "mcp-client.log" }),
  ],
});

const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  logger: logger,
});
```

### 3. Performance Monitoring

```typescript
const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  metrics: {
    enabled: true,
    endpoint: "https://your-metrics-endpoint.com",
    interval: 60000,
  },
});

// Monitor tool call performance
client.on("tool_call", (toolName, duration, success) => {
  console.log(`Tool ${toolName} took ${duration}ms, success: ${success}`);
});
```

## 🔒 Security Best Practices

### 1. Authentication Security

```typescript
// Use environment variables for sensitive data
const client = new MCPClient({
  serverUrl: process.env.MCP_SERVER_URL,
  authToken: process.env.MCP_AUTH_TOKEN,
});

// Rotate tokens regularly
const client = new MCPClient({
  serverUrl: process.env.MCP_SERVER_URL,
  authToken: await getCurrentToken(), // Function to get current token
});
```

### 2. Input Validation

```typescript
function validateSymptomSearch(params) {
  if (!params.query || typeof params.query !== "string") {
    throw new Error("Query parameter is required and must be a string");
  }

  if (params.limit && (params.limit < 1 || params.limit > 100)) {
    throw new Error("Limit must be between 1 and 100");
  }

  return params;
}

const symptoms = await client.callTool(
  "symptom_search",
  validateSymptomSearch({
    query: "engine won't start",
    limit: 5,
  })
);
```

### 3. Rate Limiting

```typescript
class RateLimitedMCPClient {
  constructor(client, maxRequestsPerMinute = 60) {
    this.client = client;
    this.maxRequests = maxRequestsPerMinute;
    this.requests = [];
  }

  async callTool(toolName, params) {
    this.cleanupOldRequests();

    if (this.requests.length >= this.maxRequests) {
      throw new Error("Rate limit exceeded");
    }

    this.requests.push(Date.now());
    return this.client.callTool(toolName, params);
  }

  cleanupOldRequests() {
    const oneMinuteAgo = Date.now() - 60000;
    this.requests = this.requests.filter((time) => time > oneMinuteAgo);
  }
}
```

## 🚀 Performance Optimization

### 1. Connection Pooling

```typescript
const client = new MCPClient({
  serverUrl: "https://your-mcp-server.com",
  authToken: "your-auth-token",
  connectionPool: {
    min: 2,
    max: 10,
    idleTimeout: 30000,
    acquireTimeout: 10000,
  },
});
```

### 2. Caching

```typescript
class CachedMCPClient {
  constructor(client, cache) {
    this.client = client;
    this.cache = cache;
  }

  async callTool(toolName, params) {
    const cacheKey = `${toolName}:${JSON.stringify(params)}`;

    // Check cache first
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Call tool and cache result
    const result = await this.client.callTool(toolName, params);
    await this.cache.set(cacheKey, result, 300); // 5 minutes TTL

    return result;
  }
}
```

### 3. Batch Operations

```typescript
class BatchMCPClient {
  constructor(client) {
    this.client = client;
    this.batch = [];
    this.batchTimeout = 100; // 100ms
  }

  async callTool(toolName, params) {
    return new Promise((resolve, reject) => {
      this.batch.push({ toolName, params, resolve, reject });

      if (this.batch.length === 1) {
        setTimeout(() => this.processBatch(), this.batchTimeout);
      }
    });
  }

  async processBatch() {
    const batch = this.batch.splice(0);

    try {
      const results = await Promise.all(
        batch.map((item) => this.client.callTool(item.toolName, item.params))
      );

      batch.forEach((item, index) => {
        item.resolve(results[index]);
      });
    } catch (error) {
      batch.forEach((item) => item.reject(error));
    }
  }
}
```

## 📚 Examples

### 1. Complete Diagnostic Flow

```typescript
async function performDiagnosis(userMessage) {
  try {
    // 1. Search for symptoms
    const symptoms = await client.callTool("symptom_search", {
      query: userMessage,
      language: "en",
      limit: 5,
    });

    if (symptoms.length === 0) {
      return { message: "No matching symptoms found" };
    }

    // 2. Get potential causes
    const causes = await client.callTool("cause_lookup", {
      symptom_id: symptoms[0].symptom_id,
      limit: 5,
    });

    // 3. Get diagnostic question
    const question = await client.callTool("get_next_question", {
      symptom_id: symptoms[0].symptom_id,
      causes: causes.map((c) => c.cause_id),
      context: { previousAnswers: [] },
    });

    return {
      symptoms,
      causes,
      question,
    };
  } catch (error) {
    console.error("Diagnosis failed:", error);
    throw error;
  }
}
```

### 2. Session Management

```typescript
class DiagnosticSession {
  constructor(client, userId) {
    this.client = client;
    this.userId = userId;
    this.sessionId = null;
  }

  async start(initialMessage) {
    const session = await this.client.callTool("create_session", {
      user_id: this.userId,
      channel: "LINE",
      initial_text: initialMessage,
    });

    this.sessionId = session.id;
    return session;
  }

  async logEvent(eventType, payload) {
    if (!this.sessionId) {
      throw new Error("Session not started");
    }

    return this.client.callTool("log_session_event", {
      session_id: this.sessionId,
      event_type: eventType,
      payload,
    });
  }

  async close(finalData) {
    if (!this.sessionId) {
      throw new Error("Session not started");
    }

    return this.client.callTool("close_session", {
      session_id: this.sessionId,
      final_data: finalData,
    });
  }
}
```

### 3. Error Recovery

```typescript
class ResilientMCPClient {
  constructor(client) {
    this.client = client;
    this.fallbackClient = null;
  }

  async callTool(toolName, params) {
    try {
      return await this.client.callTool(toolName, params);
    } catch (error) {
      if (this.isRetryableError(error)) {
        // Retry with exponential backoff
        await this.delay(1000 * Math.pow(2, this.retryCount));
        return this.callTool(toolName, params);
      }

      if (this.fallbackClient) {
        // Try fallback client
        return this.fallbackClient.callTool(toolName, params);
      }

      throw error;
    }
  }

  isRetryableError(error) {
    return (
      error.code === "NETWORK_ERROR" ||
      error.code === "TIMEOUT" ||
      error.code === "SERVER_ERROR"
    );
  }
}
```

## 🔧 Configuration Examples

### 1. Production Configuration

```typescript
const productionClient = new MCPClient({
  serverUrl: "https://mcp-server.scooter-diagnosis.com",
  authToken: process.env.MCP_AUTH_TOKEN,
  timeout: 30000,
  retries: 3,
  retryDelay: 1000,
  keepAlive: true,
  connectionPool: {
    min: 5,
    max: 20,
    idleTimeout: 30000,
  },
  circuitBreaker: {
    threshold: 5,
    timeout: 60000,
    resetTimeout: 30000,
  },
  logger: {
    level: "info",
    format: "json",
  },
  metrics: {
    enabled: true,
    endpoint: "https://metrics.scooter-diagnosis.com",
  },
});
```

### 2. Development Configuration

```typescript
const developmentClient = new MCPClient({
  serverUrl: "http://localhost:3001",
  authToken: "dev-auth-token",
  timeout: 10000,
  retries: 1,
  logger: {
    level: "debug",
    format: "text",
  },
});
```

### 3. Testing Configuration

```typescript
const testClient = new MCPClient({
  serverUrl: "http://localhost:3001",
  authToken: "test-auth-token",
  timeout: 5000,
  retries: 0,
  logger: {
    level: "error",
    format: "json",
  },
});
```

---

**This configuration guide provides comprehensive instructions for setting up and using MCP clients with the LINE Scooter Diagnosis Bot system. For additional support, please refer to the API documentation or contact the development team.**
