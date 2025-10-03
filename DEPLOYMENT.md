# LINE Scooter Diagnosis Bot - Deployment Guide

## Overview

This document provides comprehensive deployment instructions for the LINE Scooter Diagnosis Bot system, including both the LINE Bot App (Vercel) and MCP Server (Docker/Cloud).

## System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   LINE Users    │    │   LINE Bot App  │    │   MCP Server    │
│                 │◄──►│   (Vercel)      │◄──►│   (Docker)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   OpenAI API    │    │   Supabase DB   │
                       └─────────────────┘    └─────────────────┘
```

## Prerequisites

### Required Accounts and Services

- [LINE Developers Account](https://developers.line.biz/)
- [Vercel Account](https://vercel.com/)
- [Supabase Account](https://supabase.com/)
- [OpenAI Account](https://openai.com/)
- [Docker](https://www.docker.com/) (for MCP server)
- [Git](https://git-scm.com/)

### Required Environment Variables

#### LINE Bot App (Vercel)

```bash
# LINE Configuration
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_CHANNEL_SECRET=your_line_channel_secret

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o

# MCP Server Configuration
MCP_SERVER_URL=https://your-mcp-server.com
MCP_AUTH_TOKEN=your_mcp_auth_token

# Application Configuration
NODE_ENV=production
LOG_LEVEL=info
```

#### MCP Server (Docker)

```bash
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# MCP Server Configuration
MCP_AUTH_TOKEN=your_mcp_auth_token
PORT=3001
HOST=0.0.0.0

# Redis Configuration (Optional)
REDIS_URL=redis://localhost:6379

# Application Configuration
NODE_ENV=production
LOG_LEVEL=info
```

## Deployment Steps

### Phase 1: Database Setup

#### 1.1 Create Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose organization and enter project details
4. Set database password (save securely)
5. Wait for project to be ready

#### 1.2 Run Database Migrations

```bash
# Clone the repository
git clone https://github.com/your-org/scooter-diagnosis-ai.git
cd scooter-diagnosis-ai

# Navigate to database migrations
cd db-migrations

# Install dependencies
npm install

# Set environment variables
cp env.example .env
# Edit .env with your Supabase credentials

# Run migrations
npm run migrate

# Seed the database
npm run seed

# Verify database setup
npm run validate
```

#### 1.3 Configure Database Security

1. Go to Supabase Dashboard → Authentication → Policies
2. Enable Row Level Security (RLS) for all tables
3. Create policies for service role access
4. Test database connection

### Phase 2: MCP Server Deployment

#### 2.1 Local Development Setup

```bash
# Navigate to MCP server
cd mcp-server-supabase

# Install dependencies
npm install

# Set environment variables
cp env.example .env
# Edit .env with your configuration

# Build the application
npm run build

# Test locally
npm test
npm run start
```

#### 2.2 Docker Deployment

```bash
# Build Docker image
docker build -t scooter-diagnosis-mcp .

# Run container
docker run -d \
  --name scooter-diagnosis-mcp \
  -p 3001:3001 \
  -e SUPABASE_URL=your_supabase_url \
  -e SUPABASE_SERVICE_ROLE_KEY=your_service_role_key \
  -e MCP_AUTH_TOKEN=your_auth_token \
  scooter-diagnosis-mcp

# Verify deployment
curl http://localhost:3001/health
```

#### 2.3 Cloud Deployment (AWS/GCP/Azure)

**AWS ECS/Fargate:**

```bash
# Create ECS task definition
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json

# Create ECS service
aws ecs create-service \
  --cluster your-cluster \
  --service-name scooter-diagnosis-mcp \
  --task-definition scooter-diagnosis-mcp:1 \
  --desired-count 1
```

**Google Cloud Run:**

```bash
# Build and push to Google Container Registry
gcloud builds submit --tag gcr.io/your-project/scooter-diagnosis-mcp

# Deploy to Cloud Run
gcloud run deploy scooter-diagnosis-mcp \
  --image gcr.io/your-project/scooter-diagnosis-mcp \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

**Azure Container Instances:**

```bash
# Create container group
az container create \
  --resource-group your-rg \
  --name scooter-diagnosis-mcp \
  --image your-registry/scooter-diagnosis-mcp \
  --ports 3001 \
  --environment-variables \
    SUPABASE_URL=your_supabase_url \
    SUPABASE_SERVICE_ROLE_KEY=your_service_role_key \
    MCP_AUTH_TOKEN=your_auth_token
```

### Phase 3: LINE Bot App Deployment

#### 3.1 Create LINE Channel

1. Go to [LINE Developers Console](https://developers.line.biz/console/)
2. Create new provider
3. Create new channel (Messaging API)
4. Get Channel Access Token and Channel Secret
5. Set webhook URL (will be set after Vercel deployment)

#### 3.2 Deploy to Vercel

```bash
# Navigate to LINE bot app
cd line-bot-vercel

# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to Vercel
vercel

# Set environment variables
vercel env add LINE_CHANNEL_ACCESS_TOKEN
vercel env add LINE_CHANNEL_SECRET
vercel env add OPENAI_API_KEY
vercel env add MCP_SERVER_URL
vercel env add MCP_AUTH_TOKEN

# Deploy to production
vercel --prod
```

#### 3.3 Configure LINE Webhook

1. Go to LINE Developers Console → Your Channel → Messaging API
2. Set Webhook URL to: `https://your-app.vercel.app/api/line/webhook`
3. Enable webhook
4. Verify webhook (should return 200 OK)

### Phase 4: Integration Testing

#### 4.1 Test MCP Server

```bash
# Test MCP server health
curl https://your-mcp-server.com/health

# Test MCP tools
curl -X POST https://your-mcp-server.com/tools/symptom_search \
  -H "Authorization: Bearer your_auth_token" \
  -H "Content-Type: application/json" \
  -d '{"query": "engine won'\''t start", "language": "en", "limit": 5}'
```

#### 4.2 Test LINE Bot

1. Add your LINE bot as a friend
2. Send test message: "My scooter won't start"
3. Verify response and diagnostic flow
4. Test error scenarios

#### 4.3 End-to-End Testing

```bash
# Run integration tests
cd line-bot-vercel
npm run test:integration

# Run performance tests
npm run test:performance

# Run security tests
npm run test:security
```

## Monitoring and Maintenance

### Health Checks

- **LINE Bot**: `https://your-app.vercel.app/api/health`
- **MCP Server**: `https://your-mcp-server.com/health`

### Logging

- **LINE Bot**: Vercel Functions logs
- **MCP Server**: Docker logs or cloud logging service

### Performance Monitoring

- Response time monitoring
- Error rate tracking
- Cache hit rates
- Database query performance

### Security Monitoring

- Failed authentication attempts
- Suspicious request patterns
- Data access logs

## Troubleshooting

### Common Issues

#### 1. LINE Webhook Verification Failed

- Check webhook URL is correct
- Verify SSL certificate
- Check LINE channel configuration

#### 2. MCP Server Connection Failed

- Verify MCP server is running
- Check authentication token
- Verify network connectivity

#### 3. Database Connection Issues

- Check Supabase credentials
- Verify database is accessible
- Check RLS policies

#### 4. OpenAI API Errors

- Verify API key is valid
- Check rate limits
- Verify model availability

### Debug Commands

```bash
# Check MCP server logs
docker logs scooter-diagnosis-mcp

# Test database connection
npm run test:db

# Verify environment variables
npm run check:env

# Run diagnostics
npm run diagnose
```

## Security Considerations

### Environment Variables

- Never commit secrets to version control
- Use secure secret management
- Rotate keys regularly

### Network Security

- Use HTTPS for all communications
- Implement proper authentication
- Monitor for suspicious activity

### Data Privacy

- Implement PII protection
- Follow data retention policies
- Ensure GDPR compliance

## Scaling Considerations

### Horizontal Scaling

- MCP server can be scaled horizontally
- Use load balancer for multiple instances
- Implement connection pooling

### Vertical Scaling

- Monitor resource usage
- Scale based on performance metrics
- Implement auto-scaling policies

### Database Scaling

- Use Supabase connection pooling
- Implement read replicas if needed
- Monitor query performance

## Backup and Recovery

### Database Backups

- Supabase provides automatic backups
- Implement additional backup strategy
- Test recovery procedures

### Application Backups

- Version control for code
- Configuration backup
- Environment variable backup

## Cost Optimization

### Vercel Functions

- Optimize function execution time
- Minimize cold starts
- Use appropriate memory allocation

### MCP Server

- Right-size container resources
- Implement caching strategies
- Monitor resource usage

### Database

- Optimize queries
- Use appropriate indexes
- Monitor connection usage

## Support and Maintenance

### Regular Maintenance

- Update dependencies
- Monitor security advisories
- Review and rotate secrets

### Monitoring

- Set up alerts for critical issues
- Monitor performance metrics
- Track error rates

### Documentation

- Keep deployment docs updated
- Document configuration changes
- Maintain runbooks

## Contact Information

For deployment support:

- Technical Lead: [Your Name] <your.email@company.com>
- DevOps Team: devops@company.com
- Emergency Contact: +1-XXX-XXX-XXXX

---

**Last Updated**: [Current Date]
**Version**: 1.0.0
**Maintained By**: Development Team

