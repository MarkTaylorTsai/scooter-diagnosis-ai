# LINE Scooter Diagnosis Bot - Operational Runbook

## 🎯 Overview

This operational runbook provides comprehensive guidance for maintaining, monitoring, and troubleshooting the LINE Scooter Diagnosis Bot system in production.

## 📋 System Components

### Core Services

- **LINE Bot App** (Vercel): Handles user interactions and LINE messaging
- **MCP Server** (Docker/Cloud): Provides diagnostic tools and database access
- **Supabase Database** (PostgreSQL): Stores diagnostic knowledge and sessions
- **OpenAI API**: Powers AI conversation and reasoning

### Supporting Services

- **Redis Cache** (Optional): Performance optimization
- **Nginx Load Balancer** (Optional): Traffic distribution
- **Monitoring**: Health checks, metrics, and alerting

## 🔧 Daily Operations

### Health Checks

#### 1. System Health Verification

```bash
# Check LINE Bot health
curl https://your-app.vercel.app/api/health

# Check MCP Server health
curl https://your-mcp-server.com/health

# Check database connectivity
curl -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  "$SUPABASE_URL/rest/v1/"
```

#### 2. Service Status Monitoring

- **LINE Bot**: Response time < 2 seconds
- **MCP Server**: Response time < 500ms
- **Database**: Query time < 100ms
- **OpenAI API**: Response time < 3 seconds

#### 3. Error Rate Monitoring

- **Target**: < 1% error rate
- **Alert Threshold**: > 5% error rate
- **Critical Threshold**: > 10% error rate

### Performance Monitoring

#### Key Metrics

- **Request Volume**: Requests per minute
- **Response Times**: P50, P95, P99 latencies
- **Error Rates**: 4xx and 5xx responses
- **Resource Usage**: CPU, memory, disk
- **Cache Performance**: Hit rates and miss rates

#### Monitoring Tools

- **Vercel Analytics**: LINE Bot performance
- **Cloud Provider Metrics**: MCP Server resources
- **Supabase Dashboard**: Database performance
- **Custom Dashboards**: Business metrics

## 🚨 Incident Response

### Severity Levels

#### P1 - Critical (Response: 15 minutes)

- Complete service outage
- Data loss or corruption
- Security breach
- > 50% error rate

#### P2 - High (Response: 1 hour)

- Partial service degradation
- Performance issues
- > 10% error rate
- User experience impact

#### P3 - Medium (Response: 4 hours)

- Minor performance issues
- Non-critical feature failures
- < 10% error rate
- Monitoring alerts

#### P4 - Low (Response: 24 hours)

- Documentation updates
- Feature requests
- Non-urgent maintenance

### Incident Response Process

#### 1. Detection and Alerting

- Automated monitoring alerts
- User reports
- Performance degradation
- Error rate spikes

#### 2. Initial Response

```bash
# Check system status
./scripts/health-check.sh

# Review recent logs
vercel logs --follow
docker logs scooter-diagnosis-mcp

# Check error patterns
grep "ERROR" logs/application.log | tail -20
```

#### 3. Diagnosis

- Identify affected components
- Check error logs and metrics
- Verify external dependencies
- Test service connectivity

#### 4. Resolution

- Apply fixes or workarounds
- Restart services if needed
- Scale resources if required
- Update monitoring thresholds

#### 5. Post-Incident

- Document incident details
- Update runbook procedures
- Review monitoring alerts
- Implement preventive measures

## 🔄 Maintenance Procedures

### Daily Maintenance

#### 1. Log Review

```bash
# Check for errors
grep "ERROR" logs/application.log | wc -l

# Review performance metrics
./scripts/performance-report.sh

# Check resource usage
docker stats scooter-diagnosis-mcp
```

#### 2. Database Maintenance

```bash
# Check database health
npm run db:health

# Review slow queries
npm run db:analyze

# Check connection pool
npm run db:connections
```

#### 3. Cache Management

```bash
# Check cache performance
npm run cache:stats

# Clear expired cache
npm run cache:cleanup

# Monitor cache hit rates
npm run cache:monitor
```

### Weekly Maintenance

#### 1. Security Updates

```bash
# Update dependencies
npm audit
npm update

# Check for security vulnerabilities
npm audit --audit-level moderate

# Update Docker images
docker pull scooter-diagnosis-mcp:latest
```

#### 2. Performance Optimization

```bash
# Analyze performance metrics
npm run performance:analyze

# Optimize database queries
npm run db:optimize

# Review cache configuration
npm run cache:optimize
```

#### 3. Backup Verification

```bash
# Verify database backups
npm run backup:verify

# Test restore procedures
npm run backup:test-restore

# Check backup retention
npm run backup:status
```

### Monthly Maintenance

#### 1. Security Review

- Review access logs
- Audit user permissions
- Check for suspicious activity
- Update security policies

#### 2. Performance Review

- Analyze trends and patterns
- Identify optimization opportunities
- Review capacity planning
- Update monitoring thresholds

#### 3. Documentation Updates

- Update operational procedures
- Review and update runbook
- Update troubleshooting guides
- Document lessons learned

## 🔐 Security Operations

### Access Management

#### 1. User Access Review

```bash
# Review active sessions
npm run auth:list-sessions

# Check user permissions
npm run auth:check-permissions

# Audit access logs
npm run auth:audit-logs
```

#### 2. Key Rotation

```bash
# Rotate API keys
npm run keys:rotate

# Update environment variables
npm run env:update

# Restart services
npm run services:restart
```

#### 3. Security Monitoring

- Monitor for suspicious activity
- Check for unauthorized access
- Review security logs
- Update security policies

### Data Protection

#### 1. PII Handling

- Ensure PII masking in logs
- Verify data retention policies
- Check data encryption
- Review data access patterns

#### 2. Backup Security

- Encrypt backup data
- Secure backup storage
- Test backup restoration
- Verify backup integrity

## 📊 Performance Optimization

### Database Optimization

#### 1. Query Performance

```bash
# Analyze slow queries
npm run db:slow-queries

# Check index usage
npm run db:index-usage

# Optimize query plans
npm run db:optimize-queries
```

#### 2. Connection Management

```bash
# Monitor connection pool
npm run db:connections

# Check connection limits
npm run db:limits

# Optimize pool settings
npm run db:pool-optimize
```

### Caching Optimization

#### 1. Cache Performance

```bash
# Monitor cache hit rates
npm run cache:hit-rates

# Analyze cache patterns
npm run cache:patterns

# Optimize cache configuration
npm run cache:optimize
```

#### 2. Memory Management

```bash
# Check memory usage
npm run memory:usage

# Monitor garbage collection
npm run memory:gc

# Optimize memory settings
npm run memory:optimize
```

## 🚀 Deployment Procedures

### Staging Deployment

#### 1. Pre-deployment Checks

```bash
# Run test suite
npm test

# Check code quality
npm run lint
npm run type-check

# Verify security
npm audit
```

#### 2. Staging Deployment

```bash
# Deploy to staging
npm run deploy:staging

# Run integration tests
npm run test:integration

# Verify deployment
npm run verify:staging
```

#### 3. Staging Validation

- Test all functionality
- Verify performance metrics
- Check error rates
- Validate user experience

### Production Deployment

#### 1. Pre-deployment

```bash
# Final testing
npm run test:production

# Backup current version
npm run backup:create

# Prepare rollback plan
npm run rollback:prepare
```

#### 2. Production Deployment

```bash
# Deploy to production
npm run deploy:production

# Monitor deployment
npm run monitor:deployment

# Verify health
npm run health:check
```

#### 3. Post-deployment

- Monitor for 30 minutes
- Check error rates
- Verify performance
- Update documentation

## 🔧 Troubleshooting Guide

### Common Issues

#### 1. High Error Rates

**Symptoms**: Error rate > 5%
**Causes**:

- Database connectivity issues
- MCP server unavailability
- OpenAI API rate limits
- Memory or resource constraints

**Resolution**:

```bash
# Check service health
curl https://your-mcp-server.com/health

# Check database connectivity
npm run db:health

# Review error logs
grep "ERROR" logs/application.log | tail -20

# Restart services if needed
npm run services:restart
```

#### 2. Slow Response Times

**Symptoms**: Response time > 5 seconds
**Causes**:

- Database query performance
- Cache misses
- Network latency
- Resource constraints

**Resolution**:

```bash
# Check database performance
npm run db:performance

# Monitor cache hit rates
npm run cache:stats

# Check resource usage
docker stats scooter-diagnosis-mcp

# Optimize queries
npm run db:optimize
```

#### 3. Memory Issues

**Symptoms**: High memory usage, OOM errors
**Causes**:

- Memory leaks
- Large data sets
- Inefficient caching
- Resource limits

**Resolution**:

```bash
# Check memory usage
npm run memory:usage

# Monitor garbage collection
npm run memory:gc

# Optimize memory settings
npm run memory:optimize

# Restart services
npm run services:restart
```

### Database Issues

#### 1. Connection Pool Exhaustion

**Symptoms**: "too many connections" errors
**Resolution**:

```bash
# Check connection pool
npm run db:connections

# Increase pool size
npm run db:pool-increase

# Restart database connections
npm run db:restart
```

#### 2. Slow Queries

**Symptoms**: Database queries > 1 second
**Resolution**:

```bash
# Analyze slow queries
npm run db:slow-queries

# Check index usage
npm run db:index-usage

# Optimize queries
npm run db:optimize
```

### MCP Server Issues

#### 1. Authentication Failures

**Symptoms**: 401 Unauthorized errors
**Resolution**:

```bash
# Check MCP auth token
echo $MCP_AUTH_TOKEN

# Test MCP connectivity
curl -H "Authorization: Bearer $MCP_AUTH_TOKEN" \
  "$MCP_SERVER_URL/health"

# Restart MCP server
docker restart scooter-diagnosis-mcp
```

#### 2. Tool Execution Failures

**Symptoms**: MCP tool errors
**Resolution**:

```bash
# Check MCP server logs
docker logs scooter-diagnosis-mcp

# Test individual tools
npm run mcp:test-tools

# Restart MCP server
docker restart scooter-diagnosis-mcp
```

## 📈 Monitoring and Alerting

### Key Metrics

#### 1. Business Metrics

- **User Engagement**: Active users, conversation count
- **Diagnostic Success**: Successful diagnoses, resolution rate
- **User Satisfaction**: Feedback scores, completion rates

#### 2. Technical Metrics

- **Availability**: Uptime percentage
- **Performance**: Response times, throughput
- **Errors**: Error rates, error types
- **Resources**: CPU, memory, disk usage

#### 3. Security Metrics

- **Authentication**: Failed login attempts
- **Access**: Unauthorized access attempts
- **Data**: PII exposure, data breaches

### Alerting Rules

#### 1. Critical Alerts

- Service down (> 5 minutes)
- Error rate > 10%
- Database unavailable
- Security breach detected

#### 2. Warning Alerts

- Error rate > 5%
- Response time > 5 seconds
- High resource usage
- Cache hit rate < 80%

#### 3. Info Alerts

- Deployment completed
- Backup completed
- Maintenance scheduled
- Performance optimization

## 📚 Documentation Updates

### Regular Updates

#### 1. Weekly

- Update incident logs
- Review performance metrics
- Update troubleshooting guides
- Document lessons learned

#### 2. Monthly

- Review and update procedures
- Update contact information
- Review security policies
- Update monitoring thresholds

#### 3. Quarterly

- Comprehensive runbook review
- Update architecture documentation
- Review disaster recovery procedures
- Update training materials

### Change Management

#### 1. Procedure Updates

- Document all changes
- Update version control
- Notify team members
- Test updated procedures

#### 2. System Updates

- Document configuration changes
- Update deployment procedures
- Test rollback procedures
- Update monitoring

## 🆘 Emergency Contacts

### Primary Contacts

- **Technical Lead**: [Name] - [Phone] - [Email]
- **DevOps Engineer**: [Name] - [Phone] - [Email]
- **Database Admin**: [Name] - [Phone] - [Email]
- **Security Officer**: [Name] - [Phone] - [Email]

### Escalation Procedures

1. **Level 1**: On-call engineer (15 minutes)
2. **Level 2**: Technical lead (30 minutes)
3. **Level 3**: Engineering manager (1 hour)
4. **Level 4**: CTO (2 hours)

### External Contacts

- **Vercel Support**: [Support URL]
- **Supabase Support**: [Support URL]
- **OpenAI Support**: [Support URL]
- **Cloud Provider**: [Support URL]

---

**Last Updated**: 2024-01-01  
**Version**: 1.0.0  
**Maintained By**: Operations Team
