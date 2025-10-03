# Design Document

## Overview

The LINE Scooter Diagnosis Bot is architected as a distributed system with two main components: a serverless LINE bot application deployed on Vercel and a separate MCP (Model Context Protocol) server that provides structured database access. This separation ensures clean architecture with the main app handling conversation flow and user interaction, while the MCP server owns all database operations and provides grounded data to the LLM.

The core architecture follows a request-response pattern where user messages trigger a diagnostic workflow through LLM orchestration that calls MCP tools for structured data access, ensuring responses are grounded in factual database information rather than hallucinated content.

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    A[LINE User] --> B[LINE Messaging API]
    B --> C[Vercel LINE Bot App]
    C --> D[Webhook Handler]
    D --> E[Message Processor]
    E --> F[LLM Orchestrator]
    F --> G[OpenAI API with MCP Client]
    G --> H[MCP Server - Supabase Tools]
    H --> I[Supabase Database]
    F --> E
    E --> J[LINE Reply API]
    J --> B
    
    K[Session Manager] --> H
    L[Monitoring/Sentry] --> C
    M[Auth & Rate Limiting] --> H
```

### Component Architecture

The system is organized into two main applications:

**LINE Bot App (Vercel)**:
1. **API Layer**: Vercel serverless functions for LINE webhook handling
2. **Business Logic Layer**: Message processing, session orchestration, conversation flow
3. **Integration Layer**: LLM orchestration with MCP client, LINE API integration

**MCP Server (Standalone)**:
1. **Tool Layer**: MCP tool implementations with structured JSON responses
2. **Data Access Layer**: Supabase database operations with connection pooling
3. **Security Layer**: Authentication, rate limiting, input validation

### Deployment Architecture

- **LINE Bot**: Vercel Functions (Node.js 18+) - handles conversation flow
- **MCP Server**: Standalone Node.js service - handles database operations
- **Database**: Supabase Postgres with connection pooling
- **Storage**: Supabase Storage for images/attachments
- **Monitoring**: Sentry for error tracking in both applications
- **CI/CD**: GitHub Actions for automated deployment of both services

## Components and Interfaces

## LINE Bot Application Components

### 1. Webhook Handler (`/api/line/webhook`)

**Purpose**: Entry point for all LINE messaging events with signature validation.

**Interface**:
```typescript
interface WebhookRequest {
  events: LineEvent[];
  destination: string;
}

interface LineEvent {
  type: 'message' | 'postback' | 'follow' | 'unfollow';
  source: { userId: string; type: string };
  message?: { type: string; text?: string };
  postback?: { data: string };
}
```

**Responsibilities**:
- Validate LINE webhook signatures using HMAC-SHA256
- Route events to appropriate handlers (message vs postback)
- Handle rate limiting and error responses
- Log all incoming events for monitoring

### 2. Message Processor

**Purpose**: Core business logic for processing user messages and orchestrating diagnostic flow through LLM.

**Interface**:
```typescript
interface MessageProcessor {
  processMessage(userId: string, text: string): Promise<LineReplyMessage>;
  processPostback(userId: string, data: string): Promise<LineReplyMessage>;
}

interface DiagnosticSession {
  sessionId: string;
  userId: string;
  channel: string;
  initialUserText: string;
}
```

**Responsibilities**:
- Create and manage diagnostic sessions via MCP calls
- Orchestrate LLM interactions with system prompts
- Format LLM responses for LINE messaging
- Handle conversation flow and state transitions

### 3. LLM Orchestrator

**Purpose**: Manage LLM interactions with MCP client integration for grounded responses.

**Interface**:
```typescript
interface LLMOrchestrator {
  processUserMessage(sessionId: string, userText: string): Promise<string>;
  getSystemPrompt(): string;
}

interface MCPClientConfig {
  serverUrl: string;
  authToken: string;
  autoApprove: string[];
}
```

**System Prompt**:
```
You are Scooter Diagnosis Assistant. You MUST use only the provided MCP tools to fetch symptoms, causes, questions, and resolutions. Do not invent causes/resolutions. 

For user replies: present top cause(s) with confidence, give a short explanation, ask one clear follow-up question if needed, or provide the resolution with cost. Keep replies < 200 words, friendly and direct.

Token-control rules: only ask for top 5 symptoms/causes.
```

## MCP Server Components

### 4. MCP Tool Implementations

**Purpose**: Structured database access layer that provides grounded data to LLM via MCP protocol.

**Standard Response Format**:
```typescript
interface MCPResponse<T> {
  ok: boolean;
  data?: T;
  error?: {
    code: number;
    message: string;
  };
}
```

**Tool Definitions**:

```typescript
// Symptom Search Tool
interface SymptomSearchInput {
  query: string;
  lang?: string;
  limit?: number;
}

interface SymptomSearchOutput {
  candidates: {
    symptom_id: string;
    name: string;
    score: number;
    matched_phrase: string;
  }[];
}

// Cause Lookup Tool
interface CauseLookupInput {
  symptom_id: string;
  limit?: number;
}

interface CauseLookupOutput {
  causes: {
    cause_id: string;
    name: string;
    description: string;
    prior: number;
  }[];
}

// Next Question Tool
interface NextQuestionInput {
  symptom_id: string;
  top_causes: string[];
  session_context?: object;
}

interface NextQuestionOutput {
  question: {
    id: string;
    text: string;
    type: string;
    answers: {
      key: string;
      text: string;
      next_question_id?: string;
      points_to_cause_id?: string;
      evidence_score: number;
    }[];
  };
}

// Resolution Tool
interface ResolutionInput {
  cause_id: string;
}

interface ResolutionOutput {
  resolution: {
    id: string;
    title: string;
    steps: string;
    estimated_labor_minutes: number;
    estimated_cost_min: number;
    estimated_cost_max: number;
    currency: string;
    parts: {
      part_id: string;
      sku: string;
      name: string;
      unit_cost: number;
      qty: number;
    }[];
  };
}

// Session Management Tools
interface CreateSessionInput {
  user_id: string;
  channel: string;
  initial_user_text: string;
}

interface LogSessionEventInput {
  session_id: string;
  event_type: string;
  payload: object;
}

interface CloseSessionInput {
  session_id: string;
  final_cause_id?: string;
  final_resolution_id?: string;
  final_confidence?: number;
}
```

### 5. Database Service Layer (MCP Server)

**Purpose**: Direct database access layer with connection pooling, caching, and security.

**Interface**:
```typescript
interface DatabaseService {
  // Symptom operations
  searchSymptoms(query: string, lang: string, limit: number): Promise<SymptomCandidate[]>;
  
  // Cause operations
  getCausesBySymptom(symptomId: string, limit: number): Promise<Cause[]>;
  
  // Question operations
  getNextQuestion(symptomId: string, causes: string[], context: object): Promise<Question>;
  getAnswers(questionId: string): Promise<Answer[]>;
  
  // Resolution operations
  getResolution(causeId: string): Promise<Resolution>;
  
  // Session operations
  createSession(userId: string, channel: string, initialText: string): Promise<Session>;
  logSessionEvent(sessionId: string, eventType: string, payload: object): Promise<void>;
  closeSession(sessionId: string, finalData: object): Promise<void>;
}
```

**Security Features**:
- Token-based authentication for all MCP tool calls
- Rate limiting per client/token
- Input sanitization and validation
- Parameterized SQL queries only
- No raw SQL or stack traces in responses

### 6. Cost Calculator (MCP Server)

**Purpose**: Calculate accurate repair costs including parts and labor within MCP tools.

**Cost Calculation Logic** (implemented in `get_resolution` tool):
1. Retrieve latest parts pricing from `parts_price_history` with JOIN queries
2. Fall back to `default_unit_cost` if no recent pricing available
3. Include labor estimates from resolution data
4. Return structured cost data for LLM to format appropriately

**SQL Example**:
```sql
SELECT r.*, p.sku, p.name, 
       COALESCE(ph.price, p.default_unit_cost) as unit_cost,
       cp.quantity
FROM resolutions r
JOIN cause_parts cp ON cp.cause_id = r.cause_id
JOIN parts p ON p.id = cp.part_id
LEFT JOIN parts_price_history ph ON ph.part_id = p.id 
  AND ph.valid_from <= NOW() 
  AND (ph.valid_to IS NULL OR ph.valid_to > NOW())
WHERE r.cause_id = $1
```

### 7. MCP API Surface

**Purpose**: HTTP JSON-RPC endpoints for MCP tool access with authentication.

**API Design**:
```typescript
// Single RPC endpoint approach
POST /rpc
Authorization: Bearer <MCP_AUTH_TOKEN>
Content-Type: application/json

{
  "tool": "symptom_search",
  "input": {
    "query": "my scooter won't start",
    "lang": "en",
    "limit": 5
  }
}

// Alternative: Named endpoints
POST /symptom_search
POST /cause_lookup
POST /get_next_question
POST /get_resolution
POST /create_session
POST /log_session_event
POST /close_session
```

**Authentication & Security**:
- Bearer token authentication required for all endpoints
- Rate limiting per token (configurable)
- Input validation and sanitization
- Structured error responses
- No sensitive data in logs

## Data Models

### Database Schema Design

The database uses a normalized schema optimized for diagnostic workflows:

**Core Entities**:
- `symptoms`: Canonical problem descriptions
- `symptom_phrases`: Multi-language phrase variations
- `causes`: Potential root causes with metadata
- `symptom_causes`: Many-to-many with prior probabilities
- `questions`: Diagnostic questions for disambiguation
- `question_answers`: Answer options with evidence scores
- `resolutions`: Repair instructions and cost estimates
- `parts`: Replacement parts catalog
- `cause_parts`: Parts required for each cause

**Session Tracking**:
- `users`: LINE user profiles
- `sessions`: Diagnostic conversation sessions
- `session_events`: Detailed interaction logs
- `feedbacks`: User ratings and corrections

**Pricing Data**:
- `parts_price_history`: Time-series pricing data
- Supports vendor comparison and price trends

### Key Relationships

```mermaid
erDiagram
    symptoms ||--o{ symptom_phrases : has
    symptoms ||--o{ symptom_causes : linked_to
    causes ||--o{ symptom_causes : linked_from
    causes ||--o{ resolutions : has
    causes ||--o{ cause_parts : requires
    parts ||--o{ cause_parts : used_in
    parts ||--o{ parts_price_history : priced_at
    questions ||--o{ question_answers : has_options
    users ||--o{ sessions : creates
    sessions ||--o{ session_events : contains
    sessions ||--o{ feedbacks : receives
```

## Error Handling

### Error Categories and Strategies

1. **LINE API Errors**:
   - Retry with exponential backoff (max 3 attempts)
   - Log failures to Sentry with context
   - Graceful degradation with generic error messages

2. **Database Errors**:
   - Connection pool management with circuit breaker
   - Query timeout handling (5 second limit)
   - Fallback to cached data when available

3. **LLM API Errors**:
   - Rate limit handling with queue management
   - Token limit monitoring and truncation
   - Fallback to deterministic decision tree

4. **MCP Tool Errors**:
   - Input validation with detailed error messages
   - Structured error responses for LLM consumption
   - Logging for debugging and improvement

### Error Response Format

```typescript
interface ErrorResponse {
  error: string;
  code: number;
  details?: object;
  retry_after?: number;
}
```

## Testing Strategy

### Unit Testing

**Database Layer Tests**:
- Test all CRUD operations with mock data
- Verify connection pooling and error handling
- Test query performance with large datasets

**MCP Tools Tests**:
- Validate input sanitization and parameter validation
- Test error handling for invalid inputs
- Verify structured JSON output format

**Business Logic Tests**:
- Test diagnostic flow with various user inputs
- Verify Bayesian probability calculations
- Test session state management

### Integration Testing

**Webhook Flow Tests**:
- Mock LINE API requests and responses
- Test signature validation with valid/invalid signatures
- Verify end-to-end message processing

**LLM Integration Tests**:
- Mock OpenAI API responses
- Test MCP tool orchestration
- Verify prompt engineering effectiveness

**Database Integration Tests**:
- Test with real Supabase instance
- Verify migration scripts and seed data
- Test connection handling under load

### Performance Testing

**Load Testing**:
- Simulate concurrent webhook requests
- Test database connection pool limits
- Measure response time under various loads

**Caching Tests**:
- Verify cache hit/miss ratios
- Test TTL expiration behavior
- Measure performance improvement from caching

### Security Testing

**Authentication Tests**:
- Test LINE webhook signature validation
- Verify API key protection
- Test SQL injection prevention

**Privacy Tests**:
- Verify PII handling and encryption
- Test data retention policies
- Validate logging practices

## Monitoring and Observability

### Metrics Collection

**Application Metrics**:
- Request count and response times
- Error rates by endpoint and error type
- Session completion rates and user satisfaction

**Business Metrics**:
- Diagnostic accuracy (based on user feedback)
- Average session duration
- Most common symptoms and causes

**Infrastructure Metrics**:
- Database connection pool utilization
- Cache hit rates and performance
- Serverless function cold start times

### Alerting Strategy

**Critical Alerts**:
- Database connection failures
- LINE API authentication failures
- High error rates (>5% over 5 minutes)

**Warning Alerts**:
- Slow response times (>3 seconds)
- Low cache hit rates (<80%)
- Unusual traffic patterns

### Logging Standards

**Structured Logging Format**:
```json
{
  "timestamp": "2024-01-01T12:00:00Z",
  "level": "info",
  "service": "webhook-handler",
  "session_id": "uuid",
  "user_id": "line_user_id",
  "event": "message_processed",
  "duration_ms": 1250,
  "metadata": {}
}
```

**Privacy Considerations**:
- Never log user message content in plain text
- Hash or encrypt sensitive identifiers
- Implement log retention policies (90 days default)

This design provides a robust, scalable foundation for the LINE Scooter Diagnosis Bot while maintaining security, performance, and maintainability standards.