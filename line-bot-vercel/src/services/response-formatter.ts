import { Client, TextMessage, QuickReply, QuickReplyItem, PostbackAction, MessageAction } from '@line/bot-sdk';
import { appConfig } from '../config';
import { LLMResponse, LLMAction } from './llm-orchestrator';
import { Conversation } from './conversation-manager';
import { responseLogger } from '../utils/logger';

export class ResponseFormatter {
  private client: Client;

  constructor() {
    this.client = new Client({
      channelAccessToken: appConfig.line.channelAccessToken,
    });
  }

  async sendResponse(replyToken: string, response: LLMResponse, conversation: Conversation): Promise<void> {
    const startTime = Date.now();
    
    try {
      responseLogger.debug('formatting_response', {
        response_type: response.type,
        has_actions: !!response.actions,
        actions_count: response.actions?.length || 0,
        conversation_id: conversation.id,
      });

      let message: any;

      switch (response.type) {
        case 'diagnostic':
          message = await this.formatDiagnosticResponse(response, conversation);
          break;
        case 'question':
          message = await this.formatQuestionResponse(response, conversation);
          break;
        case 'resolution':
          message = await this.formatResolutionResponse(response, conversation);
          break;
        case 'greeting':
          message = await this.formatGreetingResponse(response, conversation);
          break;
        case 'error':
          message = await this.formatErrorResponse(response, conversation);
          break;
        default:
          message = await this.formatDefaultResponse(response, conversation);
      }

      // Send the message
      await this.client.replyMessage(replyToken, message);

      const duration = Date.now() - startTime;
      responseLogger.info('response_sent', {
        response_type: response.type,
        message_type: message.type,
        duration_ms: duration,
        conversation_id: conversation.id,
      });

    } catch (error) {
      const duration = Date.now() - startTime;
      responseLogger.error('response_sending_failed', {
        response_type: response.type,
        duration_ms: duration,
        conversation_id: conversation.id,
      }, error as Error);

      // Send fallback error message
      await this.sendFallbackError(replyToken);
    }
  }

  private async formatDiagnosticResponse(response: LLMResponse, conversation: Conversation): Promise<any> {
    const message: TextMessage = {
      type: 'text',
      text: response.content,
    };

    if (response.actions && response.actions.length > 0) {
      return {
        type: 'text',
        text: response.content,
        quickReply: this.createQuickReply(response.actions),
      };
    }

    return message;
  }

  private async formatQuestionResponse(response: LLMResponse, conversation: Conversation): Promise<any> {
    const message: TextMessage = {
      type: 'text',
      text: response.content,
    };

    if (response.actions && response.actions.length > 0) {
      return {
        type: 'text',
        text: response.content,
        quickReply: this.createQuickReply(response.actions),
      };
    }

    return message;
  }

  private async formatResolutionResponse(response: LLMResponse, conversation: Conversation): Promise<any> {
    const message: TextMessage = {
      type: 'text',
      text: response.content,
    };

    if (response.actions && response.actions.length > 0) {
      return {
        type: 'text',
        text: response.content,
        quickReply: this.createQuickReply(response.actions),
      };
    }

    return message;
  }

  private async formatGreetingResponse(response: LLMResponse, conversation: Conversation): Promise<any> {
    const message: TextMessage = {
      type: 'text',
      text: response.content,
    };

    if (response.actions && response.actions.length > 0) {
      return {
        type: 'text',
        text: response.content,
        quickReply: this.createQuickReply(response.actions),
      };
    }

    return message;
  }

  private async formatErrorResponse(response: LLMResponse, conversation: Conversation): Promise<any> {
    return {
      type: 'text',
      text: response.content,
    };
  }

  private async formatDefaultResponse(response: LLMResponse, conversation: Conversation): Promise<any> {
    return {
      type: 'text',
      text: response.content,
    };
  }

  private createQuickReply(actions: LLMAction[]): QuickReply {
    const items: QuickReplyItem[] = actions.slice(0, 13).map((action, index) => {
      switch (action.type) {
        case 'quick_reply':
          return {
            type: 'action',
            action: {
              type: 'postback',
              label: action.data.text.substring(0, 20), // LINE has character limits
              data: JSON.stringify(action.data),
            },
          };
        case 'button':
          return {
            type: 'action',
            action: {
              type: 'postback',
              label: action.data.text.substring(0, 20),
              data: JSON.stringify(action.data),
            },
          };
        default:
          return {
            type: 'action',
            action: {
              type: 'postback',
              label: 'Select',
              data: JSON.stringify(action.data),
            },
          };
      }
    });

    return {
      items,
    };
  }

  async sendTypingIndicator(replyToken: string): Promise<void> {
    try {
      // LINE doesn't have a typing indicator, but we can send a quick message
      await this.client.replyMessage(replyToken, {
        type: 'text',
        text: '🤔 Let me analyze that...',
      });
    } catch (error) {
      responseLogger.error('typing_indicator_failed', {}, error as Error);
    }
  }

  async sendDiagnosticProgress(replyToken: string, step: string, totalSteps: number): Promise<void> {
    try {
      const progress = '🔍'.repeat(Math.floor((step.length / totalSteps) * 5));
      const message = `Diagnosing... ${progress} (${step}/${totalSteps})`;
      
      await this.client.replyMessage(replyToken, {
        type: 'text',
        text: message,
      });
    } catch (error) {
      responseLogger.error('diagnostic_progress_failed', {}, error as Error);
    }
  }

  async sendDiagnosticSummary(replyToken: string, summary: any): Promise<void> {
    try {
      const message = `📋 **Diagnostic Summary**\n\n` +
        `**Problem:** ${summary.problem}\n` +
        `**Likely Cause:** ${summary.cause}\n` +
        `**Confidence:** ${Math.round(summary.confidence * 100)}%\n` +
        `**Estimated Cost:** ${summary.cost}\n` +
        `**Difficulty:** ${summary.difficulty}`;

      await this.client.replyMessage(replyToken, {
        type: 'text',
        text: message,
      });
    } catch (error) {
      responseLogger.error('diagnostic_summary_failed', {}, error as Error);
    }
  }

  async sendRepairInstructions(replyToken: string, instructions: any): Promise<void> {
    try {
      const message = `🔧 **Repair Instructions**\n\n` +
        `**${instructions.title}**\n\n` +
        `${instructions.steps}\n\n` +
        `**Required Parts:**\n${instructions.parts.map((part: any) => 
          `• ${part.name} (${part.quantity}x) - ${part.cost}`
        ).join('\n')}\n\n` +
        `**Total Estimated Cost:** ${instructions.totalCost}\n` +
        `**Estimated Time:** ${instructions.estimatedTime}`;

      await this.client.replyMessage(replyToken, {
        type: 'text',
        text: message,
      });
    } catch (error) {
      responseLogger.error('repair_instructions_failed', {}, error as Error);
    }
  }

  async sendHelpMessage(replyToken: string): Promise<void> {
    try {
      const message = `🆘 **How to Get Help**\n\n` +
        `1. **Describe the problem clearly**\n` +
        `   • What exactly is happening?\n` +
        `   • When does it occur?\n` +
        `   • Any unusual sounds or behaviors?\n\n` +
        `2. **Be specific**\n` +
        `   • Include details about symptoms\n` +
        `   • Mention when the problem started\n` +
        `   • Describe any changes you've noticed\n\n` +
        `3. **Examples of good descriptions:**\n` +
        `   • "My scooter won't start when I turn the key"\n` +
        `   • "The engine makes a clicking sound but doesn't start"\n` +
        `   • "The brakes feel spongy and don't stop well"`;

      await this.client.replyMessage(replyToken, {
        type: 'text',
        text: message,
      });
    } catch (error) {
      responseLogger.error('help_message_failed', {}, error as Error);
    }
  }

  async sendWelcomeMessage(replyToken: string): Promise<void> {
    try {
      const message = `🛵 **Welcome to Scooter Diagnosis Bot!**\n\n` +
        `I can help you diagnose scooter problems and guide you through repairs.\n\n` +
        `**How it works:**\n` +
        `1. Describe your scooter problem\n` +
        `2. Answer a few diagnostic questions\n` +
        `3. Get a detailed diagnosis and repair plan\n\n` +
        `**Try saying:**\n` +
        `• "My scooter won't start"\n` +
        `• "The engine is making strange noises"\n` +
        `• "The brakes feel spongy"`;

      await this.client.replyMessage(replyToken, {
        type: 'text',
        text: message,
        quickReply: {
          items: [
            {
              type: 'action',
              action: {
                type: 'postback',
                label: 'Get Help',
                data: JSON.stringify({ type: 'help' }),
              },
            },
            {
              type: 'action',
              action: {
                type: 'postback',
                label: 'Start Diagnosis',
                data: JSON.stringify({ type: 'start_diagnosis' }),
              },
            },
          ],
        },
      });
    } catch (error) {
      responseLogger.error('welcome_message_failed', {}, error as Error);
    }
  }

  private async sendFallbackError(replyToken: string): Promise<void> {
    try {
      await this.client.replyMessage(replyToken, {
        type: 'text',
        text: 'Sorry, I encountered an error. Please try again or describe your scooter problem in a different way.',
      });
    } catch (error) {
      responseLogger.error('fallback_error_failed', {}, error as Error);
    }
  }

  async sendCarouselResponse(replyToken: string, items: any[]): Promise<void> {
    try {
      const message = {
        type: 'flex',
        altText: 'Diagnostic options',
        contents: {
          type: 'carousel',
          contents: items.map(item => ({
            type: 'bubble',
            body: {
              type: 'box',
              layout: 'vertical',
              contents: [
                {
                  type: 'text',
                  text: item.title,
                  weight: 'bold',
                  size: 'md',
                },
                {
                  type: 'text',
                  text: item.description,
                  size: 'sm',
                  color: '#666666',
                  wrap: true,
                },
              ],
            },
            footer: {
              type: 'box',
              layout: 'vertical',
              contents: [
                {
                  type: 'button',
                  style: 'primary',
                  action: {
                    type: 'postback',
                    label: 'Select',
                    data: JSON.stringify(item.data),
                  },
                },
              ],
            },
          })),
        },
      };

      await this.client.replyMessage(replyToken, message);
    } catch (error) {
      responseLogger.error('carousel_response_failed', {}, error as Error);
    }
  }
}

// Singleton instance
export const responseFormatter = new ResponseFormatter();

