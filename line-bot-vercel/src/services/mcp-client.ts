import { appConfig } from '../config';
import { mcpLogger } from '../utils/logger';

export interface MCPToolRequest {
  name: string;
  arguments: any;
}

export interface MCPToolResponse {
  content: Array<{
    type: string;
    text: string;
  }>;
  isError?: boolean;
}

export interface SymptomSearchRequest {
  query: string;
  language?: string;
  limit?: number;
}

export interface CauseLookupRequest {
  symptom_id: string;
  limit?: number;
}

export interface GetNextQuestionRequest {
  symptom_id: string;
  causes: string[];
  context?: any;
}

export interface GetAnswersRequest {
  question_id: string;
}

export interface GetResolutionRequest {
  cause_id: string;
}

export interface CreateSessionRequest {
  user_id: string;
  channel: string;
  initial_text: string;
}

export interface LogSessionEventRequest {
  session_id: string;
  event_type: string;
  payload: any;
}

export interface CloseSessionRequest {
  session_id: string;
  final_data?: any;
}

export class MCPClient {
  private baseUrl: string;
  private authToken: string;

  constructor() {
    this.baseUrl = appConfig.mcp.serverUrl;
    this.authToken = appConfig.mcp.authToken;
  }

  async searchSymptoms(request: SymptomSearchRequest): Promise<any[]> {
    return this.callTool('symptom_search', request);
  }

  async getCauses(request: CauseLookupRequest): Promise<any[]> {
    return this.callTool('cause_lookup', request);
  }

  async getNextQuestion(request: GetNextQuestionRequest): Promise<any> {
    return this.callTool('get_next_question', request);
  }

  async getAnswers(request: GetAnswersRequest): Promise<any[]> {
    return this.callTool('get_answers', request);
  }

  async getResolution(request: GetResolutionRequest): Promise<any> {
    return this.callTool('get_resolution', request);
  }

  async createSession(request: CreateSessionRequest): Promise<any> {
    return this.callTool('create_session', request);
  }

  async logSessionEvent(request: LogSessionEventRequest): Promise<any> {
    return this.callTool('log_session_event', request);
  }

  async closeSession(request: CloseSessionRequest): Promise<any> {
    return this.callTool('close_session', request);
  }

  async processAnswer(request: { question_id: string; answer: string; context: any }): Promise<any> {
    // This would be a custom tool that processes an answer and determines next steps
    // For now, we'll simulate this with the existing tools
    try {
      const answers = await this.getAnswers({ question_id: request.question_id });
      
      // Find matching answer
      const matchingAnswer = answers.find(a => 
        a.text.toLowerCase().includes(request.answer.toLowerCase()) ||
        a.key === request.answer
      );

      if (matchingAnswer) {
        if (matchingAnswer.next_question_id) {
          // Get next question
          const nextQuestion = await this.getNextQuestion({
            symptom_id: request.context.symptom_id,
            causes: request.context.causes || [],
            context: request.context,
          });
          
          return {
            type: 'question',
            question: nextQuestion,
          };
        } else if (matchingAnswer.points_to_cause_id) {
          // Get resolution for the cause
          const resolution = await this.getResolution({
            cause_id: matchingAnswer.points_to_cause_id,
          });
          
          return {
            type: 'resolution',
            resolution: resolution,
          };
        }
      }

      // Default: ask for clarification
      return {
        type: 'clarification',
        message: 'I didn\'t understand your answer. Could you please select one of the options or provide more details?',
      };

    } catch (error) {
      mcpLogger.error('process_answer_failed', {
        question_id: request.question_id,
      }, error as Error);
      
      return {
        type: 'error',
        message: 'I encountered an error while processing your answer. Please try again.',
      };
    }
  }

  private async callTool(toolName: string, arguments_: any): Promise<any> {
    const startTime = Date.now();
    
    try {
      mcpLogger.debug('mcp_tool_call_start', {
        tool_name: toolName,
        arguments: arguments_,
      });

      const response = await fetch(`${this.baseUrl}/tools/${toolName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`,
        },
        body: JSON.stringify({
          name: toolName,
          arguments: arguments_,
        }),
      });

      if (!response.ok) {
        throw new Error(`MCP tool call failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      const duration = Date.now() - startTime;
      mcpLogger.info('mcp_tool_call_complete', {
        tool_name: toolName,
        duration_ms: duration,
        success: true,
      });

      return result;

    } catch (error) {
      const duration = Date.now() - startTime;
      mcpLogger.error('mcp_tool_call_failed', {
        tool_name: toolName,
        duration_ms: duration,
      }, error as Error);
      
      throw error;
    }
  }

  async healthCheck(): Promise<{ healthy: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
        },
      });

      if (!response.ok) {
        return { healthy: false, error: `Health check failed: ${response.status}` };
      }

      const result = await response.json();
      return { healthy: result.healthy, error: result.error };

    } catch (error) {
      return { healthy: false, error: (error as Error).message };
    }
  }

  async getAvailableTools(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/tools`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get tools: ${response.status}`);
      }

      const result = await response.json();
      return result.tools?.map((tool: any) => tool.name) || [];

    } catch (error) {
      mcpLogger.error('get_tools_failed', {}, error as Error);
      return [];
    }
  }
}

// Singleton instance
export const mcpClient = new MCPClient();

