# Scooter Diagnosis MCP Server

A Model Context Protocol (MCP) server that provides structured access to the scooter diagnosis database. This server enables AI assistants to perform intelligent scooter diagnostics through a standardized interface.

## Features

- **Symptom Search**: Fuzzy matching and full-text search for scooter problems
- **Cause Lookup**: Bayesian inference for potential root causes
- **Diagnostic Questions**: Intelligent question selection for disambiguation
- **Resolution Retrieval**: Step-by-step repair instructions with cost breakdown
- **Session Management**: Track diagnostic conversations and user feedback
- **Multi-language Support**: Handle different user languages
- **Caching**: Performance optimization with intelligent caching
- **Security**: Row-level security and input validation

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   LINE Bot      │    │   MCP Server    │    │   Supabase      │
│   (Vercel)      │◄──►│   (Node.js)     │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ - Webhook       │    │ - MCP Tools     │    │ - Symptoms      │
│ - LLM Orchestr. │    │ - Services      │    │ - Causes        │
│ - Conversation  │    │ - Caching       │    │ - Questions     │
│                 │    │ - Session Mgmt  │    │ - Resolutions   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Installation

### Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL database (Supabase)
- Redis (optional, for caching)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mcp-server-supabase
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   # Supabase Configuration
   SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   SUPABASE_ANON_KEY=your_anon_key
   
   # MCP Configuration
   MCP_AUTH_TOKEN=your_auth_token
   
   # Redis Configuration (optional)
   REDIS_URL=redis://localhost:6379
   
   # Logging Configuration
   LOG_LEVEL=info
   LOG_FORMAT=json
   ```

4. **Database Setup**
   ```bash
   # Run migrations
   cd ../db-migrations
   npm install
   npm run migrate
   
   # Seed data
   npm run seed
   ```

5. **Build and Start**
   ```bash
   npm run build
   npm start
   ```

## Usage

### MCP Tools

The server provides the following MCP tools:

#### 1. `symptom_search`
Search for symptoms based on user input with fuzzy matching.

**Parameters:**
- `query` (string, required): The symptom description
- `language` (string, optional): Language code (default: 'en')
- `limit` (number, optional): Maximum results (default: 10)

**Example:**
```json
{
  "name": "symptom_search",
  "arguments": {
    "query": "engine won't start",
    "language": "en",
    "limit": 5
  }
}
```

#### 2. `cause_lookup`
Get potential causes for a symptom with prior probabilities.

**Parameters:**
- `symptom_id` (string, required): The symptom ID
- `limit` (number, optional): Maximum causes (default: 10)

**Example:**
```json
{
  "name": "cause_lookup",
  "arguments": {
    "symptom_id": "550e8400-e29b-41d4-a716-446655440001",
    "limit": 5
  }
}
```

#### 3. `get_next_question`
Get the next diagnostic question for a symptom.

**Parameters:**
- `symptom_id` (string, required): The symptom ID
- `causes` (array, required): Array of potential cause IDs
- `context` (object, optional): Additional context

**Example:**
```json
{
  "name": "get_next_question",
  "arguments": {
    "symptom_id": "550e8400-e29b-41d4-a716-446655440001",
    "causes": ["660e8400-e29b-41d4-a716-446655440001"],
    "context": {"previous_answers": []}
  }
}
```

#### 4. `get_answers`
Get available answers for a question.

**Parameters:**
- `question_id` (string, required): The question ID

**Example:**
```json
{
  "name": "get_answers",
  "arguments": {
    "question_id": "770e8400-e29b-41d4-a716-446655440001"
  }
}
```

#### 5. `get_resolution`
Get repair resolution for a cause with cost breakdown.

**Parameters:**
- `cause_id` (string, required): The cause ID

**Example:**
```json
{
  "name": "get_resolution",
  "arguments": {
    "cause_id": "660e8400-e29b-41d4-a716-446655440001"
  }
}
```

#### 6. `create_session`
Create a new diagnostic session.

**Parameters:**
- `user_id` (string, required): The user ID (LINE user ID)
- `channel` (string, required): The channel (e.g., 'LINE')
- `initial_text` (string, required): The initial user text

**Example:**
```json
{
  "name": "create_session",
  "arguments": {
    "user_id": "U1234567890abcdef",
    "channel": "LINE",
    "initial_text": "My scooter won't start"
  }
}
```

#### 7. `log_session_event`
Log an event for a session.

**Parameters:**
- `session_id` (string, required): The session ID
- `event_type` (string, required): The event type
- `payload` (object, required): Event payload data

**Example:**
```json
{
  "name": "log_session_event",
  "arguments": {
    "session_id": "session_123",
    "event_type": "symptom_selected",
    "payload": {"symptom_id": "550e8400-e29b-41d4-a716-446655440001"}
  }
}
```

#### 8. `close_session`
Close a diagnostic session.

**Parameters:**
- `session_id` (string, required): The session ID
- `final_data` (object, optional): Final session data

**Example:**
```json
{
  "name": "close_session",
  "arguments": {
    "session_id": "session_123",
    "final_data": {"resolution_id": "res_001", "user_satisfied": true}
  }
}
```

## Development

### Scripts

```bash
# Development
npm run dev          # Start with hot reload
npm run build        # Build TypeScript
npm start           # Start production server

# Testing
npm test            # Run tests
npm run test:watch  # Run tests in watch mode
npm run test:coverage # Run tests with coverage

# Code Quality
npm run lint        # Run ESLint
npm run lint:fix    # Fix ESLint issues
npm run format      # Format code with Prettier
npm run type-check  # TypeScript type checking

# Docker
npm run docker:build # Build Docker image
npm run docker:run   # Run Docker container
```

### Project Structure

```
src/
├── config/           # Configuration management
├── database/         # Database service layer
├── services/         # Business logic services
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── mcp-server.ts    # Main MCP server implementation
└── index.ts         # Entry point
```

### Services

- **SymptomSearchService**: Fuzzy matching and search
- **CauseLookupService**: Bayesian cause inference
- **QuestionSelectionService**: Intelligent question selection
- **ResolutionService**: Cost calculation and repair instructions
- **SessionManagementService**: Session lifecycle management

## Database Schema

The server connects to a PostgreSQL database with the following key tables:

- **symptoms**: Scooter problems with categories and severity
- **symptom_phrases**: Multi-language phrase variations
- **causes**: Potential root causes with descriptions
- **symptom_causes**: Relationships with prior probabilities
- **questions**: Diagnostic questions for disambiguation
- **question_answers**: Answer options with evidence scores
- **resolutions**: Step-by-step repair instructions
- **parts**: Replacement parts catalog with pricing
- **sessions**: Diagnostic conversation sessions
- **session_events**: Detailed interaction logs

## Performance

### Caching Strategy

- **Memory Cache**: Fast access to frequently used data
- **Redis Cache**: Distributed caching for scalability
- **Query Optimization**: Strategic indexes and query patterns
- **Connection Pooling**: Efficient database connections

### Monitoring

- **Structured Logging**: JSON logs with metadata
- **Performance Metrics**: Query timing and cache hit rates
- **Error Tracking**: Comprehensive error logging
- **Health Checks**: Database and service health monitoring

## Security

- **Row Level Security**: Database-level access control
- **Input Validation**: Parameter validation and sanitization
- **Rate Limiting**: Prevent abuse and ensure fair usage
- **Authentication**: MCP token-based authentication
- **CORS**: Configurable cross-origin resource sharing

## Deployment

### Docker

```bash
# Build image
docker build -t mcp-server-supabase .

# Run container
docker run -p 3001:3001 \
  -e SUPABASE_URL=your_url \
  -e SUPABASE_SERVICE_ROLE_KEY=your_key \
  mcp-server-supabase
```

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `SUPABASE_URL` | Supabase project URL | Yes | - |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes | - |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | No | - |
| `MCP_AUTH_TOKEN` | MCP authentication token | No | - |
| `REDIS_URL` | Redis connection URL | No | redis://localhost:6379 |
| `LOG_LEVEL` | Logging level | No | info |
| `LOG_FORMAT` | Log format (json/text) | No | json |
| `CACHE_TTL` | Cache time-to-live (seconds) | No | 300 |
| `SESSION_TIMEOUT` | Session timeout (seconds) | No | 1800 |

## API Reference

### MCP Protocol

This server implements the Model Context Protocol (MCP) specification, providing:

- **Tool Discovery**: List available tools and their schemas
- **Tool Execution**: Execute tools with parameters
- **Error Handling**: Structured error responses
- **Logging**: Comprehensive operation logging

### Response Format

All tool responses follow the MCP standard:

```json
{
  "content": [
    {
      "type": "text",
      "text": "JSON response data"
    }
  ],
  "isError": false
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run linting and formatting
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For questions and support, please open an issue in the repository or contact the development team.