import OpenAI from 'openai';
import { appConfig } from '../config';
import { mcpClient } from '../services/mcp-client';
import { conversationManager } from './conversation-manager';
import { llmLogger } from '../utils/logger';

export interface LLMRequest {
  userId: string;
  messageText: string;
  conversationId: string;
  context: any;
}

export interface LLMResponse {
  type: 'diagnostic' | 'question' | 'resolution' | 'error' | 'greeting';
  content: string;
  actions?: LLMAction[];
  metadata?: any;
}

export interface LLMAction {
  type: 'quick_reply' | 'postback' | 'carousel' | 'button';
  data: any;
}

export class LLMOrchestrator {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: appConfig.openai.apiKey,
    });
  }

  async processMessage(request: LLMRequest): Promise<LLMResponse> {
    const startTime = Date.now();
    
    try {
      llmLogger.info('llm_processing_start', {
        user_id: request.userId,
        conversation_id: request.conversationId,
        message_length: request.messageText.length,
      });

      // Analyze the user's message to determine intent
      const intent = await this.analyzeIntent(request.messageText);
      
      llmLogger.debug('intent_analyzed', {
        user_id: request.userId,
        intent: intent.type,
        confidence: intent.confidence,
      });

      // Route to appropriate handler based on intent
      let response: LLMResponse;
      
      switch (intent.type) {
        case 'symptom_description':
          response = await this.handleSymptomDescription(request, intent);
          break;
        case 'question_answer':
          response = await this.handleQuestionAnswer(request, intent);
          break;
        case 'greeting':
          response = await this.handleGreeting(request);
          break;
        case 'help':
          response = await this.handleHelp(request);
          break;
        case 'unclear':
          response = await this.handleUnclear(request);
          break;
        default:
          response = await this.handleDefault(request);
      }

      // Update conversation context
      await conversationManager.updateContext(request.conversationId, {
        lastIntent: intent,
        lastResponse: response,
        timestamp: new Date().toISOString(),
      });

      const duration = Date.now() - startTime;
      llmLogger.info('llm_processing_complete', {
        user_id: request.userId,
        conversation_id: request.conversationId,
        response_type: response.type,
        duration_ms: duration,
      });

      return response;

    } catch (error) {
      const duration = Date.now() - startTime;
      llmLogger.error('llm_processing_failed', {
        user_id: request.userId,
        conversation_id: request.conversationId,
        duration_ms: duration,
      }, error as Error);

      return {
        type: 'error',
        content: 'I apologize, but I encountered an error while processing your message. Please try again.',
        metadata: { error: (error as Error).message },
      };
    }
  }

  async processPostback(request: { userId: string; postbackData: any; conversationId: string; context: any }): Promise<LLMResponse> {
    const startTime = Date.now();
    
    try {
      llmLogger.info('postback_processing_start', {
        user_id: request.userId,
        conversation_id: request.conversationId,
        postback_type: request.postbackData.type,
      });

      let response: LLMResponse;

      switch (request.postbackData.type) {
        case 'symptom_selected':
          response = await this.handleSymptomSelection(request);
          break;
        case 'question_answer':
          response = await this.handleQuestionAnswer(request, { type: 'question_answer', confidence: 1.0 });
          break;
        case 'resolution_request':
          response = await this.handleResolutionRequest(request);
          break;
        default:
          response = await this.handleDefault(request);
      }

      const duration = Date.now() - startTime;
      llmLogger.info('postback_processing_complete', {
        user_id: request.userId,
        conversation_id: request.conversationId,
        response_type: response.type,
        duration_ms: duration,
      });

      return response;

    } catch (error) {
      const duration = Date.now() - startTime;
      llmLogger.error('postback_processing_failed', {
        user_id: request.userId,
        conversation_id: request.conversationId,
        duration_ms: duration,
      }, error as Error);

      return {
        type: 'error',
        content: 'I apologize, but I encountered an error while processing your selection. Please try again.',
        metadata: { error: (error as Error).message },
      };
    }
  }

  async processQuickReply(request: { userId: string; quickReplyData: any; conversationId: string; context: any }): Promise<LLMResponse> {
    // Similar to processPostback but for quick replies
    return this.processPostback(request);
  }

  private async analyzeIntent(messageText: string): Promise<{ type: string; confidence: number; data?: any }> {
    try {
      const completion = await this.openai.chat.completions.create({
        model: appConfig.openai.model,
        messages: [
          {
            role: 'system',
            content: `You are an intent analyzer for a scooter diagnosis bot. Analyze the user's message and determine the intent.

Possible intents:
- symptom_description: User describes a scooter problem
- question_answer: User answers a diagnostic question
- greeting: User greets the bot
- help: User asks for help
- unclear: Message is unclear or not related to scooter diagnosis

Respond with JSON: {"type": "intent_type", "confidence": 0.0-1.0, "data": {...}}`,
          },
          {
            role: 'user',
            content: messageText,
          },
        ],
        temperature: 0.1,
        max_tokens: 200,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        return { type: 'unclear', confidence: 0.0 };
      }

      try {
        return JSON.parse(response);
      } catch {
        return { type: 'unclear', confidence: 0.0 };
      }
    } catch (error) {
      llmLogger.error('intent_analysis_failed', {}, error as Error);
      return { type: 'unclear', confidence: 0.0 };
    }
  }

  private async handleSymptomDescription(request: LLMRequest, intent: any): Promise<LLMResponse> {
    try {
      // Search for symptoms using MCP client
      const symptoms = await mcpClient.searchSymptoms({
        query: request.messageText,
        language: 'en',
        limit: 5,
      });

      if (symptoms.length === 0) {
        return {
          type: 'diagnostic',
          content: 'I understand you\'re having a scooter problem, but I couldn\'t find a specific match for your description. Could you provide more details about what\'s happening with your scooter?',
          actions: [
            {
              type: 'quick_reply',
              data: {
                type: 'help',
                text: 'Get help with describing the problem',
              },
            },
          ],
        };
      }

      // Get causes for the most likely symptom
      const topSymptom = symptoms[0];
      const causes = await mcpClient.getCauses({
        symptom_id: topSymptom.symptom_id,
        limit: 5,
      });

      // Get next question
      const question = await mcpClient.getNextQuestion({
        symptom_id: topSymptom.symptom_id,
        causes: causes.map(c => c.cause_id),
        context: request.context,
      });

      return {
        type: 'diagnostic',
        content: `I found a potential match for your problem: "${topSymptom.name}". Let me ask you a few questions to narrow down the cause.\n\n${question.text}`,
        actions: this.formatQuestionActions(question),
        metadata: {
          symptom_id: topSymptom.symptom_id,
          question_id: question.id,
        },
      };

    } catch (error) {
      llmLogger.error('symptom_description_handling_failed', {
        user_id: request.userId,
      }, error as Error);

      return {
        type: 'error',
        content: 'I encountered an error while analyzing your scooter problem. Please try again.',
      };
    }
  }

  private async handleQuestionAnswer(request: LLMRequest, intent: any): Promise<LLMResponse> {
    try {
      // Get the current question from context
      const currentQuestion = request.context.currentQuestion;
      if (!currentQuestion) {
        return {
          type: 'diagnostic',
          content: 'I don\'t have a current question to process. Please describe your scooter problem again.',
        };
      }

      // Process the answer and get next question or resolution
      const nextStep = await mcpClient.processAnswer({
        question_id: currentQuestion.id,
        answer: request.messageText,
        context: request.context,
      });

      if (nextStep.type === 'question') {
        return {
          type: 'question',
          content: nextStep.question.text,
          actions: this.formatQuestionActions(nextStep.question),
          metadata: {
            question_id: nextStep.question.id,
          },
        };
      } else if (nextStep.type === 'resolution') {
        return {
          type: 'resolution',
          content: `Based on our diagnosis, here's what's likely wrong and how to fix it:\n\n**${nextStep.resolution.title}**\n\n${nextStep.resolution.steps}`,
          actions: [
            {
              type: 'button',
              data: {
                type: 'resolution_request',
                text: 'Get detailed repair instructions',
                data: { resolution_id: nextStep.resolution.id },
              },
            },
          ],
          metadata: {
            resolution_id: nextStep.resolution.id,
          },
        };
      } else {
        return {
          type: 'diagnostic',
          content: 'Thank you for the information. Let me analyze this further and get back to you with a diagnosis.',
        };
      }

    } catch (error) {
      llmLogger.error('question_answer_handling_failed', {
        user_id: request.userId,
      }, error as Error);

      return {
        type: 'error',
        content: 'I encountered an error while processing your answer. Please try again.',
      };
    }
  }

  private async handleGreeting(request: LLMRequest): Promise<LLMResponse> {
    return {
      type: 'greeting',
      content: 'Hello! I\'m your scooter diagnosis assistant. I can help you figure out what\'s wrong with your scooter. Just describe the problem you\'re experiencing, and I\'ll guide you through the diagnosis process.\n\nFor example, you could say:\n• "My scooter won\'t start"\n• "The engine is making strange noises"\n• "The brakes feel spongy"',
      actions: [
        {
          type: 'quick_reply',
          data: {
            type: 'help',
            text: 'How to describe problems',
          },
        },
      ],
    };
  }

  private async handleHelp(request: LLMRequest): Promise<LLMResponse> {
    return {
      type: 'greeting',
      content: 'Here\'s how to get the best diagnosis:\n\n1. **Describe the problem clearly** - What exactly is happening?\n2. **Include symptoms** - Any unusual sounds, smells, or behaviors?\n3. **Mention when it happens** - During startup, while riding, etc.\n4. **Be specific** - The more details, the better the diagnosis\n\nTry describing your problem now!',
    };
  }

  private async handleUnclear(request: LLMRequest): Promise<LLMResponse> {
    return {
      type: 'diagnostic',
      content: 'I\'m not sure I understand your message. Could you please describe your scooter problem in more detail? For example:\n\n• "My scooter won\'t start"\n• "The engine is making strange noises"\n• "The brakes feel spongy"',
      actions: [
        {
          type: 'quick_reply',
          data: {
            type: 'help',
            text: 'Get help with describing problems',
          },
        },
      ],
    };
  }

  private async handleDefault(request: LLMRequest): Promise<LLMResponse> {
    return {
      type: 'diagnostic',
      content: 'I\'m here to help with scooter diagnosis. Please describe what\'s wrong with your scooter, and I\'ll guide you through the diagnosis process.',
    };
  }

  private async handleSymptomSelection(request: any): Promise<LLMResponse> {
    // Handle when user selects a symptom from a list
    return this.handleSymptomDescription(request, { type: 'symptom_description', confidence: 1.0 });
  }

  private async handleResolutionRequest(request: any): Promise<LLMResponse> {
    try {
      const resolution = await mcpClient.getResolution({
        cause_id: request.postbackData.cause_id,
      });

      return {
        type: 'resolution',
        content: `**${resolution.title}**\n\n${resolution.steps}\n\n**Estimated Cost:** ${resolution.currency} ${resolution.estimated_cost_min}-${resolution.estimated_cost_max}\n**Labor Time:** ${Math.round(resolution.estimated_labor_minutes / 60 * 100) / 100} hours`,
        actions: [
          {
            type: 'button',
            data: {
              type: 'start_new_diagnosis',
              text: 'Start new diagnosis',
            },
          },
        ],
        metadata: {
          resolution_id: resolution.id,
        },
      };

    } catch (error) {
      llmLogger.error('resolution_request_handling_failed', {
        user_id: request.userId,
      }, error as Error);

      return {
        type: 'error',
        content: 'I encountered an error while retrieving the repair instructions. Please try again.',
      };
    }
  }

  private formatQuestionActions(question: any): LLMAction[] {
    if (!question.answers || question.answers.length === 0) {
      return [];
    }

    return question.answers.slice(0, 4).map((answer: any) => ({
      type: 'quick_reply' as const,
      data: {
        type: 'question_answer',
        text: answer.text,
        data: {
          question_id: question.id,
          answer_key: answer.key,
        },
      },
    }));
  }
}

// Singleton instance
export const llmOrchestrator = new LLMOrchestrator();

