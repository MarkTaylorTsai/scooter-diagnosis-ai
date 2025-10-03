"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const supabase_client_1 = require("./database/supabase-client");
const symptom_search_service_1 = require("./services/symptom-search-service");
const cause_lookup_service_1 = require("./services/cause-lookup-service");
const question_selection_service_1 = require("./services/question-selection-service");
const resolution_service_1 = require("./services/resolution-service");
const session_management_service_1 = require("./services/session-management-service");
const logger_1 = require("./utils/logger");
class ScooterDiagnosisMCPServer {
    server;
    isInitialized = false;
    constructor() {
        this.server = new index_js_1.Server({
            name: 'scooter-diagnosis-mcp-server',
            version: '1.0.0',
        });
        this.setupToolHandlers();
        this.setupErrorHandling();
    }
    setupToolHandlers() {
        this.server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: 'symptom_search',
                        description: 'Search for symptoms based on user input with fuzzy matching',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                query: {
                                    type: 'string',
                                    description: 'The symptom description or problem text',
                                },
                                language: {
                                    type: 'string',
                                    description: 'Language code (default: en)',
                                    default: 'en',
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Maximum number of results (default: 10)',
                                    default: 10,
                                },
                            },
                            required: ['query'],
                        },
                    },
                    {
                        name: 'cause_lookup',
                        description: 'Get potential causes for a symptom with prior probabilities',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                symptom_id: {
                                    type: 'string',
                                    description: 'The symptom ID to get causes for',
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Maximum number of causes (default: 10)',
                                    default: 10,
                                },
                            },
                            required: ['symptom_id'],
                        },
                    },
                    {
                        name: 'get_next_question',
                        description: 'Get the next diagnostic question for a symptom',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                symptom_id: {
                                    type: 'string',
                                    description: 'The symptom ID',
                                },
                                causes: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'Array of potential cause IDs',
                                },
                                context: {
                                    type: 'object',
                                    description: 'Additional context for question selection',
                                },
                            },
                            required: ['symptom_id', 'causes'],
                        },
                    },
                    {
                        name: 'get_answers',
                        description: 'Get available answers for a question',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                question_id: {
                                    type: 'string',
                                    description: 'The question ID',
                                },
                            },
                            required: ['question_id'],
                        },
                    },
                    {
                        name: 'get_resolution',
                        description: 'Get repair resolution for a cause with cost breakdown',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                cause_id: {
                                    type: 'string',
                                    description: 'The cause ID to get resolution for',
                                },
                            },
                            required: ['cause_id'],
                        },
                    },
                    {
                        name: 'create_session',
                        description: 'Create a new diagnostic session',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                user_id: {
                                    type: 'string',
                                    description: 'The user ID (LINE user ID)',
                                },
                                channel: {
                                    type: 'string',
                                    description: 'The channel (e.g., LINE)',
                                },
                                initial_text: {
                                    type: 'string',
                                    description: 'The initial user text',
                                },
                            },
                            required: ['user_id', 'channel', 'initial_text'],
                        },
                    },
                    {
                        name: 'log_session_event',
                        description: 'Log an event for a session',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                session_id: {
                                    type: 'string',
                                    description: 'The session ID',
                                },
                                event_type: {
                                    type: 'string',
                                    description: 'The event type',
                                },
                                payload: {
                                    type: 'object',
                                    description: 'Event payload data',
                                },
                            },
                            required: ['session_id', 'event_type', 'payload'],
                        },
                    },
                    {
                        name: 'close_session',
                        description: 'Close a diagnostic session',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                session_id: {
                                    type: 'string',
                                    description: 'The session ID',
                                },
                                final_data: {
                                    type: 'object',
                                    description: 'Final session data',
                                },
                            },
                            required: ['session_id'],
                        },
                    },
                ],
            };
        });
        this.server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case 'symptom_search':
                        return await this.handleSymptomSearch(args);
                    case 'cause_lookup':
                        return await this.handleCauseLookup(args);
                    case 'get_next_question':
                        return await this.handleGetNextQuestion(args);
                    case 'get_answers':
                        return await this.handleGetAnswers(args);
                    case 'get_resolution':
                        return await this.handleGetResolution(args);
                    case 'create_session':
                        return await this.handleCreateSession(args);
                    case 'log_session_event':
                        return await this.handleLogSessionEvent(args);
                    case 'close_session':
                        return await this.handleCloseSession(args);
                    default:
                        throw new Error(`Unknown tool: ${name}`);
                }
            }
            catch (error) {
                logger_1.toolLogger.error('tool_call_failed', {
                    tool_name: name,
                    arguments: args,
                }, error);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Error executing tool ${name}: ${error.message}`,
                        },
                    ],
                    isError: true,
                };
            }
        });
    }
    async handleSymptomSearch(args) {
        const { query, language = 'en', limit = 10 } = args;
        const results = await symptom_search_service_1.symptomSearchService.searchSymptomsWithFallback(query, language, limit);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        results: results.map(result => ({
                            symptom_id: result.symptom_id,
                            name: result.name,
                            description: result.description,
                            category: result.category,
                            severity: result.severity,
                            confidence: result.confidence,
                        })),
                        total: results.length,
                    }, null, 2),
                },
            ],
        };
    }
    async handleCauseLookup(args) {
        const { symptom_id, limit = 10 } = args;
        const causes = await cause_lookup_service_1.causeLookupService.getCausesWithConfidence(symptom_id, limit);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        causes: causes.map(cause => ({
                            cause_id: cause.cause_id,
                            name: cause.name,
                            description: cause.description,
                            prior_probability: cause.prior,
                        })),
                        total: causes.length,
                    }, null, 2),
                },
            ],
        };
    }
    async handleGetNextQuestion(args) {
        const { symptom_id, causes, context = {} } = args;
        const question = await question_selection_service_1.questionSelectionService.getNextQuestion(symptom_id, causes, context);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        question_id: question.id,
                        text: question.text,
                        type: question.type,
                        answers: question.answers.map(answer => ({
                            key: answer.key,
                            text: answer.text,
                            next_question_id: answer.next_question_id,
                            points_to_cause_id: answer.points_to_cause_id,
                            evidence_score: answer.evidence_score,
                        })),
                    }, null, 2),
                },
            ],
        };
    }
    async handleGetAnswers(args) {
        const { question_id } = args;
        const answers = await question_selection_service_1.questionSelectionService.getAnswers(question_id);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        answers: answers.map(answer => ({
                            key: answer.key,
                            text: answer.text,
                            next_question_id: answer.next_question_id,
                            points_to_cause_id: answer.points_to_cause_id,
                            evidence_score: answer.evidence_score,
                        })),
                        total: answers.length,
                    }, null, 2),
                },
            ],
        };
    }
    async handleGetResolution(args) {
        const { cause_id } = args;
        const resolution = await resolution_service_1.resolutionService.getResolutionWithCostBreakdown(cause_id);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        resolution_id: resolution.id,
                        title: resolution.title,
                        steps: resolution.steps,
                        estimated_labor_minutes: resolution.estimated_labor_minutes,
                        estimated_cost_min: resolution.estimated_cost_min,
                        estimated_cost_max: resolution.estimated_cost_max,
                        currency: resolution.currency,
                        parts: resolution.parts.map(part => ({
                            part_id: part.part_id,
                            sku: part.sku,
                            name: part.name,
                            unit_cost: part.unit_cost,
                            quantity: part.qty,
                        })),
                        cost_breakdown: resolution.costBreakdown,
                    }, null, 2),
                },
            ],
        };
    }
    async handleCreateSession(args) {
        const { user_id, channel, initial_text } = args;
        const session = await session_management_service_1.sessionManagementService.createSession(user_id, channel, initial_text);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        session_id: session.id,
                        user_id: session.user_id,
                        channel: session.channel,
                        initial_user_text: session.initial_user_text,
                        created_at: session.created_at.toISOString(),
                        updated_at: session.updated_at.toISOString(),
                    }, null, 2),
                },
            ],
        };
    }
    async handleLogSessionEvent(args) {
        const { session_id, event_type, payload } = args;
        await session_management_service_1.sessionManagementService.logSessionEvent(session_id, event_type, payload);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        success: true,
                        session_id,
                        event_type,
                        timestamp: new Date().toISOString(),
                    }, null, 2),
                },
            ],
        };
    }
    async handleCloseSession(args) {
        const { session_id, final_data = {} } = args;
        await session_management_service_1.sessionManagementService.closeSession(session_id, final_data);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        success: true,
                        session_id,
                        closed_at: new Date().toISOString(),
                        final_data,
                    }, null, 2),
                },
            ],
        };
    }
    setupErrorHandling() {
        this.server.onerror = (error) => {
            logger_1.toolLogger.error('mcp_server_error', {}, error);
        };
        process.on('SIGINT', async () => {
            logger_1.toolLogger.info('mcp_server_shutdown_signal');
            await this.shutdown();
            process.exit(0);
        });
        process.on('SIGTERM', async () => {
            logger_1.toolLogger.info('mcp_server_termination_signal');
            await this.shutdown();
            process.exit(0);
        });
    }
    async initialize() {
        if (this.isInitialized) {
            return;
        }
        try {
            logger_1.toolLogger.info('mcp_server_initialization_start');
            await supabase_client_1.supabaseManager.connect();
            setInterval(async () => {
                try {
                    await session_management_service_1.sessionManagementService.cleanupExpiredSessions();
                }
                catch (error) {
                    logger_1.toolLogger.error('session_cleanup_interval_failed', {}, error);
                }
            }, 5 * 60 * 1000);
            this.isInitialized = true;
            logger_1.toolLogger.info('mcp_server_initialization_complete');
        }
        catch (error) {
            logger_1.toolLogger.error('mcp_server_initialization_failed', {}, error);
            throw error;
        }
    }
    async start() {
        try {
            await this.initialize();
            const transport = new stdio_js_1.StdioServerTransport();
            await this.server.connect(transport);
            logger_1.toolLogger.info('mcp_server_started', {
                server_name: 'scooter-diagnosis-mcp-server',
                version: '1.0.0',
            });
        }
        catch (error) {
            logger_1.toolLogger.error('mcp_server_start_failed', {}, error);
            throw error;
        }
    }
    async shutdown() {
        try {
            logger_1.toolLogger.info('mcp_server_shutdown_start');
            session_management_service_1.sessionManagementService.clearAllSessions();
            await supabase_client_1.supabaseManager.disconnect();
            this.isInitialized = false;
            logger_1.toolLogger.info('mcp_server_shutdown_complete');
        }
        catch (error) {
            logger_1.toolLogger.error('mcp_server_shutdown_failed', {}, error);
            throw error;
        }
    }
}
const server = new ScooterDiagnosisMCPServer();
server.start().catch((error) => {
    logger_1.toolLogger.error('mcp_server_startup_failed', {}, error);
    process.exit(1);
});
exports.default = server;
//# sourceMappingURL=mcp-server.js.map