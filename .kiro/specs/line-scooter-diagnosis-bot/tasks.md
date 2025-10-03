# Implementation Plan

## Project Structure Overview

This implementation creates two separate applications:
1. **LINE Bot App** (`line-bot-vercel/`) - Vercel serverless app handling LINE integration and LLM orchestration
2. **MCP Server** (`mcp-server-supabase/`) - Standalone Node.js service providing database access via MCP tools
3. **Shared Assets** (`db-migrations/`) - Database schema, migrations, and seed data

- [ ] 1. Project Setup and Infrastructure Foundation
- [ ] 1.1 Initialize LINE Bot Vercel project structure
  - Create line-bot-vercel/ directory with TypeScript, Express, and Vercel configuration
  - Set up development environment with ESLint, Prettier, and Jest
  - Configure environment variables for LINE and LLM integration
  - Create basic project structure with api/, src/, and tests/ directories
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 1.2 Initialize MCP Server project structure
  - Create mcp-server-supabase/ directory with Node.js and TypeScript setup
  - Configure MCP server dependencies and development tools
  - Set up environment variables for Supabase and authentication
  - Create project structure with tools/, database/, and tests/ directories
  - _Requirements: 7.1, 7.5, 8.1_

- [ ] 1.3 Create shared database migrations repository
  - Create db-migrations/ directory with SQL migration files
  - Set up migration scripts and seed data structure
  - Create ER diagram generation and documentation tools
  - _Requirements: 8.1, 8.2_

- [ ] 2. Shared Database Schema and Migrations
- [ ] 2.1 Create comprehensive Supabase database schema
  - Write SQL migration files for all tables (symptoms, causes, questions, resolutions, etc.)
  - Implement foreign key constraints, indexes, and full-text search setup
  - Create database roles and security policies for MCP server access
  - Generate ER diagram PNG and table documentation
  - _Requirements: 8.1, 8.2, 8.3_

- [ ] 2.2 Implement comprehensive seed data for MVP
  - Create seed data SQL files with realistic symptoms, causes, and diagnostic questions
  - Implement parts catalog with pricing data and labor estimates
  - Create test fixtures and example diagnostic scenarios
  - Include multi-language symptom phrases for testing
  - _Requirements: 8.1, 8.2, 10.2_

- [ ] 3. MCP Server Database Service Layer
- [ ] 3.1 Implement base database service with Supabase integration
  - Create DatabaseService class with Supabase client and connection pooling
  - Implement authentication, error handling, and query logging
  - Set up input validation and SQL injection prevention
  - Write unit tests for connection management and security
  - _Requirements: 8.1, 8.3, 8.4, 9.4_

- [ ] 3.2 Implement symptom search with full-text and fuzzy matching
  - Code full-text search using PostgreSQL tsvector and trigram matching
  - Implement scoring algorithm with ILIKE fallback for no matches
  - Add multi-language support and phrase matching
  - Write unit tests for search accuracy and performance
  - _Requirements: 2.1, 2.2, 8.2, 10.2_

- [ ] 3.3 Implement cause lookup with prior probabilities
  - Code cause retrieval by symptom with JOIN queries
  - Implement prior probability ordering and limit handling
  - Add cause metadata and description retrieval
  - Write unit tests for cause lookup and data integrity
  - _Requirements: 4.1, 4.2_

- [ ] 3.4 Implement intelligent question selection
  - Code question retrieval with discriminatory power calculation
  - Implement answer options retrieval with evidence scores
  - Add question priority and context-based selection
  - Write unit tests for question selection algorithms
  - _Requirements: 3.1, 3.2, 3.4_

- [ ] 3.5 Implement resolution retrieval with cost calculation
  - Code resolution retrieval with parts and pricing JOIN queries
  - Implement latest pricing lookup with fallback to default costs
  - Add labor cost calculation and currency handling
  - Write unit tests for cost calculations and pricing accuracy
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 3.6 Implement session management operations
  - Code session creation, event logging, and session closure
  - Implement user management and session state tracking
  - Add privacy-compliant logging with PII protection
  - Write unit tests for session lifecycle and data retention
  - _Requirements: 6.1, 6.2, 6.3, 9.1, 9.2_

- [ ] 4. MCP Server Tool Implementation
- [ ] 4.1 Create MCP tool framework and base classes
  - Define TypeScript interfaces for all MCP tool inputs and outputs
  - Create base MCP tool class with standardized response format
  - Implement authentication, rate limiting, and input validation
  - Set up structured error handling and logging
  - _Requirements: 7.1, 7.5, 8.1, 9.4_

- [ ] 4.2 Implement symptom_search MCP tool
  - Create symptom_search tool with query validation and database integration
  - Implement full-text search with scoring and language support
  - Add caching layer for frequent searches (optional)
  - Write unit tests for search functionality and edge cases
  - _Requirements: 7.1, 2.1, 2.3, 10.2_

- [ ] 4.3 Implement cause_lookup MCP tool
  - Create cause_lookup tool with UUID validation and database queries
  - Implement cause retrieval with prior probabilities and descriptions
  - Add error handling for invalid symptom IDs
  - Write unit tests for cause lookup and validation
  - _Requirements: 7.2, 4.1_

- [ ] 4.4 Implement get_next_question MCP tool
  - Create get_next_question tool with context processing and cause analysis
  - Implement question selection based on discriminatory power
  - Add answer options retrieval with evidence scores
  - Write unit tests for question selection algorithms
  - _Requirements: 7.3, 3.1, 3.4_

- [ ] 4.5 Implement get_answers MCP tool
  - Create get_answers tool for retrieving question answer options
  - Implement answer validation and evidence score retrieval
  - Add support for next question chaining
  - Write unit tests for answer retrieval and validation
  - _Requirements: 3.2, 3.3_

- [ ] 4.6 Implement get_resolution MCP tool
  - Create get_resolution tool with cause ID validation
  - Implement resolution retrieval with parts, pricing, and cost calculation
  - Add labor cost calculation and currency handling
  - Write unit tests for resolution data and cost accuracy
  - _Requirements: 7.4, 5.1, 5.3, 5.4, 5.5_

- [ ] 4.7 Implement session management MCP tools
  - Create create_session, log_session_event, and close_session tools
  - Implement session lifecycle management with proper data validation
  - Add privacy-compliant event logging and session closure
  - Write unit tests for session management and data integrity
  - _Requirements: 6.1, 6.2, 6.3, 9.1, 9.2_

- [ ] 5. MCP Server API and Security Layer
- [ ] 5.1 Implement HTTP JSON-RPC API endpoints
  - Create Express server with /rpc endpoint for MCP tool calls
  - Implement alternative named endpoints for each tool
  - Add request/response logging and performance monitoring
  - Write integration tests for API endpoints
  - _Requirements: 7.1, 7.5_

- [ ] 5.2 Implement authentication and rate limiting
  - Create Bearer token authentication middleware
  - Implement rate limiting per token with configurable limits
  - Add request validation and sanitization
  - Write security tests for authentication and rate limiting
  - _Requirements: 9.4, 11.1_

- [ ] 5.3 Implement MCP server deployment configuration
  - Create Dockerfile for containerized deployment
  - Set up environment variable configuration
  - Add health check endpoints and monitoring
  - Create deployment documentation and run instructions
  - _Requirements: All MCP tools depend on proper deployment_

- [ ] 6. LINE Bot Application - Messaging Integration
- [ ] 6.1 Implement LINE webhook signature validation
  - Create signature validation utility using HMAC-SHA256
  - Implement request validation middleware for Vercel functions
  - Add security logging and invalid request handling
  - Write unit tests for signature validation scenarios
  - _Requirements: 1.4, 9.4_

- [ ] 6.2 Implement LINE webhook event processing
  - Create webhook handler for processing LINE events (message, postback)
  - Implement event routing to message processor
  - Add error handling and response formatting
  - Write unit tests for event processing and routing
  - _Requirements: 1.1, 1.2_

- [ ] 6.3 Implement LINE messaging API client
  - Create LINE API client for sending replies and push messages
  - Implement retry logic with exponential backoff for API failures
  - Add message formatting and rich content support
  - Write unit tests for API client and error scenarios
  - _Requirements: 1.3, 11.2_

- [ ] 7. LINE Bot Application - LLM Integration and Orchestration
- [ ] 7.1 Implement OpenAI API client with MCP client integration
  - Create OpenAI client with MCP client configuration
  - Implement system prompt management and tool usage enforcement
  - Add error handling, rate limiting, and fallback mechanisms
  - Write unit tests for LLM client and MCP integration
  - _Requirements: 7.1, 7.5, 11.2_

- [ ] 7.2 Implement message processor with session orchestration
  - Create MessageProcessor class that orchestrates LLM calls with MCP tools
  - Implement session creation via MCP create_session calls
  - Add conversation flow management and response formatting
  - Write unit tests for message processing and session management
  - _Requirements: 2.1, 2.2, 6.1, 7.1_

- [ ] 7.3 Implement diagnostic conversation flow
  - Create conversation flow logic that handles diagnostic progression
  - Implement postback handling for user answer selections
  - Add session closure and final diagnosis handling
  - Write unit tests for conversation flow and state management
  - _Requirements: 3.1, 3.2, 4.3, 4.4, 6.3_

- [ ] 8. LINE Bot Application - Vercel Serverless Functions
- [ ] 8.1 Implement LINE webhook Vercel function
  - Create /api/line/webhook Vercel function with proper serverless configuration
  - Implement request validation, signature verification, and event processing
  - Add response formatting and error handling for LINE API requirements
  - Write integration tests for webhook with mocked LINE events and MCP responses
  - _Requirements: 1.1, 1.2, 1.3, 1.5_

- [ ] 8.2 Implement admin and monitoring endpoints
  - Create health check endpoint for LINE bot status monitoring
  - Implement optional admin endpoints for configuration and debugging
  - Add metrics collection for request counts and response times
  - Write tests for monitoring endpoints and admin functionality
  - _Requirements: 11.1, 11.3_

- [ ] 8.3 Configure Vercel deployment and environment management
  - Set up Vercel project configuration with proper environment variables
  - Implement staging and production environment separation
  - Add deployment scripts and serverless function optimization
  - Create deployment documentation and configuration examples
  - _Requirements: All LINE bot requirements depend on proper deployment_

- [ ] 9. Error Handling and Monitoring (Both Applications)
- [ ] 9.1 Implement comprehensive error handling for LINE bot
  - Create error classes for LINE API, MCP client, and LLM errors
  - Implement error middleware for Vercel functions with proper logging
  - Add fallback mechanisms for MCP server unavailability
  - Write unit tests for error handling and recovery scenarios
  - _Requirements: 11.1, 11.2, 11.4_

- [ ] 9.2 Implement error handling and monitoring for MCP server
  - Create error classes for database, authentication, and validation errors
  - Implement structured error responses and logging
  - Add circuit breaker patterns for database failures
  - Write unit tests for MCP server error scenarios
  - _Requirements: 11.1, 11.2, 8.4_

- [ ] 9.3 Integrate Sentry for both applications
  - Configure Sentry SDK for LINE bot with proper context and user tracking
  - Set up Sentry for MCP server with database and tool error tracking
  - Implement performance monitoring and alerting
  - Write tests for error reporting and alert generation
  - _Requirements: 11.1, 11.4_

- [ ] 9.4 Implement structured logging and metrics
  - Create logging utilities with structured JSON format for both applications
  - Implement metrics collection for performance and business KPIs
  - Add privacy-compliant logging with PII protection
  - Write tests for logging functionality and metrics accuracy
  - _Requirements: 11.3, 9.1, 9.2_

- [ ] 10. Performance Optimization and Caching
- [ ] 10.1 Implement caching layer for MCP server
  - Create optional Redis caching for frequent symptom searches
  - Implement in-memory caching with TTL for cause lookups
  - Add cache invalidation strategies and performance monitoring
  - Write unit tests for cache operations and performance improvements
  - _Requirements: 8.3_

- [ ] 10.2 Optimize database queries and indexes
  - Add database indexes for frequently queried columns (symptoms, causes)
  - Implement query optimization for complex joins and full-text searches
  - Add connection pooling optimization and query performance monitoring
  - Write performance tests to validate query optimization
  - _Requirements: 8.2, 8.4_

- [ ] 10.3 Optimize LINE bot serverless performance
  - Implement connection reuse and warm-up strategies for Vercel functions
  - Add response caching for static content and configuration
  - Optimize MCP client connection management and request batching
  - Write performance tests for serverless function cold start and response times
  - _Requirements: 1.3, 8.5_

- [ ] 11. Security Implementation (Both Applications)
- [ ] 11.1 Implement security for MCP server
  - Create comprehensive input validation and sanitization for all MCP tools
  - Implement SQL injection prevention with parameterized queries only
  - Add authentication token validation and secure token storage
  - Write security tests for input validation and injection prevention
  - _Requirements: 8.1, 9.4_

- [ ] 11.2 Implement security for LINE bot application
  - Create LINE webhook signature validation and request authentication
  - Implement secure MCP client authentication with token management
  - Add input validation for user messages and postback data
  - Write security tests for LINE integration and MCP client security
  - _Requirements: 1.4, 9.4_

- [ ] 11.3 Implement data privacy and PII protection
  - Create data encryption utilities for sensitive information in both applications
  - Implement privacy-compliant logging with PII masking
  - Add data retention policies and automated cleanup procedures
  - Write tests for privacy compliance and data protection
  - _Requirements: 9.1, 9.2, 9.3_

- [ ] 12. Multi-language Support
- [ ] 12.1 Implement multi-language support in MCP server
  - Extend symptom_search tool to support language parameter
  - Implement language-specific phrase matching and scoring
  - Add language fallback mechanisms for missing translations
  - Write tests for multi-language search functionality and accuracy
  - _Requirements: 10.2, 10.4_

- [ ] 12.2 Implement language detection in LINE bot
  - Create language detection service for user messages
  - Implement language preference storage via MCP session management
  - Add language context passing to MCP tool calls
  - Write unit tests for language detection and preference handling
  - _Requirements: 10.1, 10.5_

- [ ] 13. Testing Infrastructure (Both Applications)
- [ ] 13.1 Create comprehensive unit test suite for MCP server
  - Write unit tests for all MCP tools and database operations
  - Implement test fixtures and database mocking for isolated testing
  - Add security tests for authentication and input validation
  - Achieve >90% code coverage for MCP server components
  - _Requirements: 12.1, 12.4_

- [ ] 13.2 Create comprehensive unit test suite for LINE bot
  - Write unit tests for message processing and LLM orchestration
  - Implement mocking for MCP client and LINE API interactions
  - Add tests for conversation flow and error handling
  - Achieve >90% code coverage for LINE bot components
  - _Requirements: 12.1, 12.3_

- [ ] 13.3 Create integration test suite
  - Write integration tests for MCP server with real database
  - Implement end-to-end tests for LINE bot with mocked MCP responses
  - Create cross-application tests for complete diagnostic scenarios
  - Add performance tests for both applications under load
  - _Requirements: 12.2, 12.4_

- [ ] 13.4 Implement acceptance test scenarios
  - Create automated tests for all acceptance criteria from requirements
  - Implement test scenarios for basic diagnostic flows and edge cases
  - Write tests to verify LLM responses are grounded in MCP tool data
  - Add negative test cases for error handling and security
  - _Requirements: 12.5_

- [ ] 14. Deployment and CI/CD (Both Applications)
- [ ] 14.1 Configure MCP server deployment
  - Create Dockerfile and container configuration for MCP server
  - Set up environment variable management and secrets handling
  - Implement health checks and monitoring for containerized deployment
  - Create deployment documentation and operational runbooks
  - _Requirements: All MCP server requirements depend on proper deployment_

- [ ] 14.2 Configure LINE bot Vercel deployment
  - Set up Vercel project with proper serverless function configuration
  - Implement environment variable management for staging and production
  - Add deployment optimization for cold start performance
  - Create Vercel deployment documentation and configuration examples
  - _Requirements: All LINE bot requirements depend on proper deployment_

- [ ] 14.3 Implement GitHub Actions CI/CD pipeline
  - Create GitHub Actions workflow for both applications
  - Implement automated testing, security scanning, and deployment
  - Add database migration automation and environment promotion
  - Set up automated dependency updates and security monitoring
  - _Requirements: 12.5_

- [ ] 15. Documentation and Handoff Materials
- [ ] 15.1 Create comprehensive documentation for MCP server
  - Write detailed README with setup instructions and environment variables
  - Create MCP tool contract documentation with JSON schemas
  - Document database schema mappings and maintenance procedures
  - Generate example MCP tool responses and usage examples
  - _Requirements: All MCP server requirements benefit from proper documentation_

- [ ] 15.2 Create comprehensive documentation for LINE bot
  - Write detailed README with Vercel setup and deployment instructions
  - Create Postman collection for webhook testing and debugging
  - Document LLM integration and MCP client configuration
  - Generate example conversation transcripts and diagnostic flows
  - _Requirements: All LINE bot requirements benefit from proper documentation_

- [ ] 15.3 Create shared documentation and operational materials
  - Generate ER diagram PNG and table documentation from database schema
  - Create operational runbook for key rotation, price updates, and maintenance
  - Write privacy policy snippet and data retention documentation
  - Create example MCP client configuration for LLM integration
  - _Requirements: All requirements benefit from proper operational documentation_

- [ ] 16. Final Integration and System Testing
- [ ] 16.1 Perform end-to-end system integration testing
  - Test complete user journeys from LINE message through MCP tools to resolution
  - Validate MCP server tools work correctly with LINE bot LLM integration
  - Verify performance meets acceptable response time requirements for serverless
  - Test failure scenarios and recovery mechanisms between applications
  - _Requirements: All requirements must be validated in integration_

- [ ] 16.2 Conduct security and privacy compliance review
  - Perform security audit of both applications and their interactions
  - Validate MCP server authentication and LINE bot signature validation
  - Test privacy policy compliance and data retention across both systems
  - Verify no sensitive data leakage between applications
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 11.1, 11.4_

- [ ] 16.3 Validate acceptance criteria and deliverables
  - Test all acceptance criteria from requirements document
  - Verify all deliverables are complete (repos, migrations, tests, docs)
  - Validate example conversation flows work end-to-end
  - Confirm handoff checklist items are ready for production deployment
  - _Requirements: 12.5, All requirements validation_