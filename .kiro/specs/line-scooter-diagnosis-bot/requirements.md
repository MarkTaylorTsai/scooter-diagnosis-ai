# Requirements Document

## Introduction

The LINE Scooter Diagnosis Bot is an intelligent chatbot system that helps scooter owners diagnose mechanical problems through conversational interaction. The system integrates with LINE Messaging API to provide a natural chat interface, uses LLM technology with MCP (Model Context Protocol) tooling to interpret user descriptions, and maintains a comprehensive knowledge base in Supabase Postgres to provide accurate diagnoses, repair recommendations, and cost estimates.

The bot follows a structured diagnostic flow: it interprets free-text problem descriptions, asks targeted follow-up questions to narrow down potential causes, applies probabilistic reasoning to identify the most likely issues, and provides detailed repair resolutions with cost estimates. All interactions are logged for continuous improvement and machine learning purposes.

## Requirements

### Requirement 1: LINE Messaging Integration

**User Story:** As a scooter owner, I want to interact with the diagnosis bot through LINE messaging, so that I can get help using a familiar chat interface.

#### Acceptance Criteria

1. WHEN a user sends a message to the LINE bot THEN the system SHALL receive and validate the webhook payload
2. WHEN the system receives a valid LINE webhook event THEN it SHALL process message events and postback events appropriately
3. WHEN processing user messages THEN the system SHALL reply through LINE's messaging API within acceptable response times
4. WHEN validating webhook requests THEN the system SHALL verify LINE's signature to ensure security
5. IF the webhook signature is invalid THEN the system SHALL reject the request with appropriate error response

### Requirement 2: Natural Language Problem Interpretation

**User Story:** As a scooter owner, I want to describe my scooter's problem in natural language, so that I don't need to use technical terminology or follow rigid formats.

#### Acceptance Criteria

1. WHEN a user describes a problem in free text THEN the system SHALL use LLM to interpret and normalize the symptom description
2. WHEN multiple potential symptoms match the description THEN the system SHALL ask for clarification before proceeding
3. WHEN no clear symptom match is found THEN the system SHALL ask the user to rephrase and provide example formats
4. WHEN the system identifies a symptom THEN it SHALL store the normalized symptom ID for the session
5. IF the user input is ambiguous THEN the system SHALL present disambiguation options rather than guessing

### Requirement 3: Intelligent Diagnostic Questioning

**User Story:** As a scooter owner, I want the bot to ask me targeted questions about my scooter's symptoms, so that it can accurately identify the problem without overwhelming me with irrelevant questions.

#### Acceptance Criteria

1. WHEN the system has identified potential causes THEN it SHALL select the most discriminatory question to ask next
2. WHEN presenting questions THEN the system SHALL provide clear answer options (yes/no, multiple choice, etc.)
3. WHEN the user answers a question THEN the system SHALL update the probability scores for potential causes using Bayesian inference
4. WHEN a cause probability exceeds the confidence threshold (0.7) THEN the system SHALL proceed to provide resolution
5. IF no discriminatory questions remain THEN the system SHALL present the top 3 most likely causes with their confidence levels

### Requirement 4: Probabilistic Cause Determination

**User Story:** As a scooter owner, I want the bot to identify the most likely cause of my problem based on symptoms and my answers, so that I can focus on the right repair approach.

#### Acceptance Criteria

1. WHEN analyzing symptoms THEN the system SHALL retrieve associated causes with their prior probabilities from the knowledge base
2. WHEN processing user answers THEN the system SHALL apply evidence scores to update cause probabilities using naive Bayes
3. WHEN multiple causes remain likely THEN the system SHALL present up to 3 top causes with confidence percentages
4. WHEN a single cause has high confidence THEN the system SHALL proceed directly to resolution recommendations
5. IF cause probabilities are too close THEN the system SHALL ask additional discriminatory questions

### Requirement 5: Repair Resolution and Cost Estimation

**User Story:** As a scooter owner, I want to receive detailed repair instructions and accurate cost estimates, so that I can make informed decisions about fixing my scooter.

#### Acceptance Criteria

1. WHEN a cause is identified THEN the system SHALL retrieve the corresponding repair resolution from the knowledge base
2. WHEN providing repair steps THEN the system SHALL include clear, step-by-step instructions
3. WHEN calculating costs THEN the system SHALL include parts costs, labor costs, and provide min/max estimates
4. WHEN retrieving parts pricing THEN the system SHALL use the most recent price data from parts_price_history
5. IF recent pricing is unavailable THEN the system SHALL fall back to default_unit_cost with appropriate buffer

### Requirement 6: Session Management and Logging

**User Story:** As a system administrator, I want all diagnostic sessions to be properly tracked and logged, so that we can analyze usage patterns and improve the system.

#### Acceptance Criteria

1. WHEN a user starts a new conversation THEN the system SHALL create a new session record with unique session ID
2. WHEN significant events occur during diagnosis THEN the system SHALL log them with timestamps and relevant data
3. WHEN a session concludes THEN the system SHALL record the final diagnosis, resolution, and confidence level
4. WHEN users provide feedback THEN the system SHALL store ratings and comments linked to the session
5. IF a session exceeds maximum duration THEN the system SHALL automatically close it and clean up resources

### Requirement 7: MCP Tool Integration

**User Story:** As a system developer, I want the LLM to access diagnostic data through well-defined MCP tools, so that responses are grounded in factual knowledge base data rather than hallucinated information.

#### Acceptance Criteria

1. WHEN the LLM needs symptom data THEN it SHALL use the symptom_search MCP tool with query parameters
2. WHEN looking up potential causes THEN the LLM SHALL use the cause_lookup MCP tool with symptom ID
3. WHEN selecting diagnostic questions THEN the LLM SHALL use the get_next_question MCP tool with context
4. WHEN providing resolutions THEN the LLM SHALL use the get_resolution MCP tool with cause ID
5. IF any MCP tool returns an error THEN the system SHALL handle it gracefully and provide appropriate user feedback

### Requirement 8: Database Operations and Performance

**User Story:** As a system user, I want fast and reliable access to diagnostic information, so that I can get help without delays or system failures.

#### Acceptance Criteria

1. WHEN performing database queries THEN the system SHALL use parameterized SQL to prevent injection attacks
2. WHEN searching symptoms THEN the system SHALL use full-text and trigram search for fuzzy matching
3. WHEN retrieving frequently accessed data THEN the system SHALL implement appropriate caching with TTL
4. WHEN database operations fail THEN the system SHALL retry with exponential backoff and provide user feedback
5. IF response times exceed acceptable limits THEN the system SHALL log performance metrics for optimization

### Requirement 9: Security and Privacy Protection

**User Story:** As a scooter owner, I want my personal information and conversations to be protected, so that my privacy is maintained while using the service.

#### Acceptance Criteria

1. WHEN storing user data THEN the system SHALL only collect minimal necessary information (LINE user ID, display name)
2. WHEN logging conversations THEN the system SHALL not store sensitive personal information in plain text
3. WHEN handling webhook requests THEN the system SHALL validate LINE signatures to prevent unauthorized access
4. WHEN managing API keys THEN the system SHALL never log secrets in plain text
5. IF data retention limits are reached THEN the system SHALL automatically purge old session data

### Requirement 10: Multi-language Support

**User Story:** As a non-English speaking scooter owner, I want to interact with the bot in my preferred language, so that I can effectively communicate my problems.

#### Acceptance Criteria

1. WHEN users interact in different languages THEN the system SHALL detect and store the user's language preference
2. WHEN searching symptoms THEN the system SHALL match phrases in the user's specified language
3. WHEN presenting questions and responses THEN the system SHALL use the appropriate language for the user
4. WHEN no translation is available THEN the system SHALL gracefully fall back to a default language
5. IF language detection fails THEN the system SHALL prompt the user to specify their preferred language

### Requirement 11: Error Handling and Monitoring

**User Story:** As a system administrator, I want comprehensive error tracking and monitoring, so that I can quickly identify and resolve issues affecting users.

#### Acceptance Criteria

1. WHEN system errors occur THEN they SHALL be logged to Sentry with appropriate context and stack traces
2. WHEN API calls fail THEN the system SHALL implement retry logic with exponential backoff
3. WHEN monitoring metrics THEN the system SHALL track request counts, response times, and error rates
4. WHEN critical errors occur THEN the system SHALL send alerts to administrators
5. IF the system becomes unavailable THEN users SHALL receive appropriate error messages explaining the situation

### Requirement 12: Testing and Quality Assurance

**User Story:** As a development team member, I want comprehensive automated testing, so that we can confidently deploy changes without breaking existing functionality.

#### Acceptance Criteria

1. WHEN developing database operations THEN unit tests SHALL verify all CRUD operations and edge cases
2. WHEN testing webhook flows THEN integration tests SHALL mock LINE API and LLM responses
3. WHEN validating diagnostic logic THEN tests SHALL verify correct symptom matching and cause determination
4. WHEN testing MCP tools THEN tests SHALL verify proper input validation and error handling
5. IF any test fails THEN the deployment pipeline SHALL prevent the release until issues are resolved