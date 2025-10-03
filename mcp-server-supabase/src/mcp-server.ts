import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { supabaseManager } from './database/supabase-client';
import { symptomSearchService } from './services/symptom-search-service';
import { causeLookupService } from './services/cause-lookup-service';
import { questionSelectionService } from './services/question-selection-service';
import { resolutionService } from './services/resolution-service';
import { sessionManagementService } from './services/session-management-service';
import { toolLogger } from './utils/logger';

class ScooterDiagnosisMCPServer {
  private server: Server;
  private isInitialized: boolean = false;

  constructor() {
    this.server = new Server(
      {
        name: 'scooter-diagnosis-mcp-server',
        version: '1.0.0',
      }
    );

    this.setupToolHandlers();
    this.setupErrorHandling();
  }

  private setupToolHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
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

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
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
      } catch (error) {
        toolLogger.error('tool_call_failed', {
          tool_name: name,
          arguments: args,
        }, error as Error);
        
        return {
          content: [
            {
              type: 'text',
              text: `Error executing tool ${name}: ${(error as Error).message}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async handleSymptomSearch(args: any): Promise<any> {
    const { query, language = 'en', limit = 10 } = args;
    
    const results = await symptomSearchService.searchSymptomsWithFallback(query, language, limit);
    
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

  private async handleCauseLookup(args: any): Promise<any> {
    const { symptom_id, limit = 10 } = args;
    
    const causes = await causeLookupService.getCausesWithConfidence(symptom_id, limit);
    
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

  private async handleGetNextQuestion(args: any): Promise<any> {
    const { symptom_id, causes, context = {} } = args;
    
    const question = await questionSelectionService.getNextQuestion(symptom_id, causes, context);
    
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

  private async handleGetAnswers(args: any): Promise<any> {
    const { question_id } = args;
    
    const answers = await questionSelectionService.getAnswers(question_id);
    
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

  private async handleGetResolution(args: any): Promise<any> {
    const { cause_id } = args;
    
    const resolution = await resolutionService.getResolutionWithCostBreakdown(cause_id);
    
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

  private async handleCreateSession(args: any): Promise<any> {
    const { user_id, channel, initial_text } = args;
    
    const session = await sessionManagementService.createSession(user_id, channel, initial_text);
    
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

  private async handleLogSessionEvent(args: any): Promise<any> {
    const { session_id, event_type, payload } = args;
    
    await sessionManagementService.logSessionEvent(session_id, event_type, payload);
    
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

  private async handleCloseSession(args: any): Promise<any> {
    const { session_id, final_data = {} } = args;
    
    await sessionManagementService.closeSession(session_id, final_data);
    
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

  private setupErrorHandling(): void {
    this.server.onerror = (error) => {
      toolLogger.error('mcp_server_error', {}, error);
    };

    process.on('SIGINT', async () => {
      toolLogger.info('mcp_server_shutdown_signal');
      await this.shutdown();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      toolLogger.info('mcp_server_termination_signal');
      await this.shutdown();
      process.exit(0);
    });
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      toolLogger.info('mcp_server_initialization_start');

      // Initialize database connection
      await supabaseManager.connect();

      // Start session cleanup interval
      setInterval(async () => {
        try {
          await sessionManagementService.cleanupExpiredSessions();
        } catch (error) {
          toolLogger.error('session_cleanup_interval_failed', {}, error as Error);
        }
      }, 5 * 60 * 1000); // Every 5 minutes

      this.isInitialized = true;
      toolLogger.info('mcp_server_initialization_complete');
    } catch (error) {
      toolLogger.error('mcp_server_initialization_failed', {}, error as Error);
      throw error;
    }
  }

  async start(): Promise<void> {
    try {
      await this.initialize();

      const transport = new StdioServerTransport();
      await this.server.connect(transport);

      toolLogger.info('mcp_server_started', {
        server_name: 'scooter-diagnosis-mcp-server',
        version: '1.0.0',
      });
    } catch (error) {
      toolLogger.error('mcp_server_start_failed', {}, error as Error);
      throw error;
    }
  }

  async shutdown(): Promise<void> {
    try {
      toolLogger.info('mcp_server_shutdown_start');

      // Close all active sessions
      sessionManagementService.clearAllSessions();

      // Disconnect from database
      await supabaseManager.disconnect();

      this.isInitialized = false;
      toolLogger.info('mcp_server_shutdown_complete');
    } catch (error) {
      toolLogger.error('mcp_server_shutdown_failed', {}, error as Error);
      throw error;
    }
  }
}

// Create and start the server
const server = new ScooterDiagnosisMCPServer();

// Start the server
server.start().catch((error) => {
  toolLogger.error('mcp_server_startup_failed', {}, error);
  process.exit(1);
});

export default server;
