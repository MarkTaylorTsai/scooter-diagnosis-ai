# LINE Scooter Diagnosis Bot

An intelligent LINE Bot that provides scooter diagnosis using AI and MCP (Model Context Protocol) tools. The bot helps users diagnose scooter problems through natural language conversation and provides detailed repair instructions.

## Features

- **Natural Language Processing**: Understands user descriptions of scooter problems
- **Intelligent Diagnosis**: Uses AI to analyze symptoms and determine causes
- **Interactive Q&A**: Asks targeted questions to narrow down the problem
- **Repair Instructions**: Provides step-by-step repair guides with cost estimates
- **Multi-language Support**: Handles different user languages
- **Session Management**: Tracks conversation context and user progress
- **Error Handling**: Robust error handling and recovery
- **Monitoring**: Comprehensive logging and performance metrics

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   LINE Users    │    │   LINE Bot      │    │   MCP Server    │
│                 │◄──►│   (Vercel)      │◄──►│   (Node.js)     │
│ - Text Messages │    │                 │    │                 │
│ - Quick Replies │    │ - Webhook       │    │ - Database      │
│ - Postbacks     │    │ - LLM Orchestr. │    │ - Tools         │
│                 │    │ - Conversation  │    │ - Services      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Installation

### Prerequisites

- Node.js 18.0.0 or higher
- LINE Developer Account
- OpenAI API Key
- MCP Server running
- Vercel Account (for deployment)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd line-bot-vercel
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
   # LINE Bot Configuration
   LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
   LINE_CHANNEL_SECRET=your_line_channel_secret
   LINE_WEBHOOK_URL=https://your-app.vercel.app/webhook
   
   # OpenAI Configuration
   OPENAI_API_KEY=your_openai_api_key
   OPENAI_MODEL=gpt-4
   
   # MCP Server Configuration
   MCP_SERVER_URL=http://localhost:3001
   MCP_AUTH_TOKEN=your_mcp_auth_token
   ```

4. **Build and Test**
   ```bash
   npm run build
   npm test
   ```

## Deployment

### Vercel Deployment

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

3. **Set Environment Variables**
   ```bash
   vercel env add LINE_CHANNEL_ACCESS_TOKEN
   vercel env add LINE_CHANNEL_SECRET
   vercel env add OPENAI_API_KEY
   vercel env add MCP_SERVER_URL
   vercel env add MCP_AUTH_TOKEN
   ```

4. **Configure LINE Webhook**
   - Set webhook URL to: `https://your-app.vercel.app/webhook`
   - Enable webhook events: `message`, `postback`, `follow`, `unfollow`

## Usage

### User Interaction

1. **Start Conversation**
   - User sends a message describing their scooter problem
   - Bot analyzes the problem and asks diagnostic questions

2. **Diagnostic Process**
   - Bot asks targeted questions to narrow down the cause
   - User answers using quick replies or text
   - Bot processes answers and asks follow-up questions

3. **Resolution**
   - Bot provides diagnosis with likely cause
   - Shows repair instructions with cost estimates
   - Offers to start new diagnosis

### Example Conversation

```
User: My scooter won't start

Bot: I found a potential match for your problem: "Engine won't start". 
Let me ask you a few questions to narrow down the cause.

When you turn the key, what happens?
• Nothing at all
• Clicking sound
• Engine tries to start but fails
• Other

User: [Selects "Clicking sound"]

Bot: The clicking sound suggests a battery issue. Let me ask one more question:

How old is your battery?
• Less than 1 year
• 1-2 years
• More than 2 years
• Don't know

User: [Selects "More than 2 years"]

Bot: Based on our diagnosis, here's what's likely wrong:

**Dead Battery**
Your battery is likely dead or dying. The clicking sound indicates the starter is trying to engage but doesn't have enough power.

**Repair Steps:**
1. Check battery voltage with multimeter
2. If below 12.6V, charge or replace battery
3. Clean battery terminals
4. Test starter system

**Estimated Cost:** $50-150
**Difficulty:** Easy
**Time:** 30-60 minutes
```

## API Reference

### Webhook Endpoint

**POST** `/webhook`

Handles LINE webhook events.

**Headers:**
- `Content-Type: application/json`
- `x-line-signature: <signature>`

**Body:**
```json
{
  "events": [
    {
      "type": "message",
      "source": {
        "userId": "U1234567890abcdef"
      },
      "message": {
        "type": "text",
        "text": "My scooter won't start"
      },
      "replyToken": "reply_token"
    }
  ]
}
```

### Health Check

**GET** `/health`

Returns service health status.

**Response:**
```json
{
  "status": "healthy",
  "uptime": 3600,
  "memory": {
    "rss": 50,
    "heapTotal": 30,
    "heapUsed": 20,
    "external": 5
  },
  "monitoring": {
    "requestCount": 100,
    "responseTime": 150,
    "errorCount": 0,
    "lastRequest": "2024-01-01T00:00:00.000Z"
  }
}
```

## Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `LINE_CHANNEL_ACCESS_TOKEN` | LINE Bot channel access token | Yes | - |
| `LINE_CHANNEL_SECRET` | LINE Bot channel secret | Yes | - |
| `LINE_WEBHOOK_URL` | LINE webhook URL | Yes | - |
| `OPENAI_API_KEY` | OpenAI API key | Yes | - |
| `OPENAI_MODEL` | OpenAI model to use | No | gpt-4 |
| `MCP_SERVER_URL` | MCP server URL | Yes | - |
| `MCP_AUTH_TOKEN` | MCP authentication token | No | - |
| `LOG_LEVEL` | Logging level | No | info |
| `CONVERSATION_TIMEOUT` | Conversation timeout (seconds) | No | 1800 |

### LINE Bot Configuration

1. **Create LINE Bot**
   - Go to LINE Developers Console
   - Create new provider and channel
   - Set channel type to "Messaging API"

2. **Configure Webhook**
   - Set webhook URL to your Vercel deployment
   - Enable webhook events: `message`, `postback`, `follow`, `unfollow`
   - Set response mode to "Bot"

3. **Get Credentials**
   - Copy Channel Access Token
   - Copy Channel Secret
   - Set webhook URL

## Development

### Scripts

```bash
# Development
npm run dev          # Start Vercel dev server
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
```

### Project Structure

```
src/
├── webhook/           # Webhook handling
├── services/          # Business logic services
├── middleware/         # Express middleware
├── config/           # Configuration management
├── utils/            # Utility functions
├── types/            # TypeScript type definitions
└── index.ts          # Entry point

api/
└── webhook.ts        # Vercel API route
```

### Services

- **WebhookHandler**: LINE webhook processing and signature validation
- **MessageProcessor**: Message processing and routing
- **LLMOrchestrator**: AI conversation orchestration
- **MCPClient**: MCP server communication
- **ConversationManager**: Session and conversation management
- **ResponseFormatter**: LINE message formatting

## Monitoring

### Logging

The bot uses structured JSON logging with the following levels:
- `debug`: Detailed debugging information
- `info`: General information
- `warn`: Warning messages
- `error`: Error messages

### Metrics

- Request count and response time
- Error rates and types
- Memory usage and performance
- Conversation statistics

### Health Checks

- Service health endpoint
- MCP server connectivity
- LINE API connectivity
- Memory and performance monitoring

## Security

### Webhook Security
- LINE signature validation
- Request rate limiting
- Input validation and sanitization

### Data Protection
- No persistent storage of user data
- Secure environment variable handling
- Request/response logging with PII protection

## Troubleshooting

### Common Issues

1. **Webhook not receiving events**
   - Check LINE webhook URL configuration
   - Verify signature validation
   - Check Vercel deployment status

2. **MCP server connection failed**
   - Verify MCP server is running
   - Check MCP_SERVER_URL configuration
   - Verify network connectivity

3. **OpenAI API errors**
   - Check API key configuration
   - Verify API quota and limits
   - Check model availability

### Debug Mode

Enable debug logging:
```env
LOG_LEVEL=debug
```

### Error Handling

The bot includes comprehensive error handling:
- Graceful error recovery
- User-friendly error messages
- Detailed error logging
- Automatic retry mechanisms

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