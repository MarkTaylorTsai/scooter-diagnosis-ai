import { WebhookEvent, MessageEvent, TextEventMessage, PostbackEvent } from '@line/bot-sdk';
import { llmOrchestrator } from './llm-orchestrator';
import { conversationManager } from './conversation-manager';
import { responseFormatter } from './response-formatter';
import { messageLogger } from '../utils/logger';

export class MessageProcessor {
  async processTextMessage(event: MessageEvent, textMessage: TextEventMessage): Promise<void> {
    const startTime = Date.now();
    const userId = event.source.userId;
    const messageText = textMessage.text;

    try {
      messageLogger.info('processing_text_message', {
        user_id: userId,
        message_text: messageText.substring(0, 100), // Truncate for logging
        reply_token: event.replyToken,
      });

      // Get or create conversation context
      const conversation = await conversationManager.getOrCreateConversation(userId, {
        channel: 'LINE',
        initialMessage: messageText,
      });

      // Process the message with LLM orchestrator
      const response = await llmOrchestrator.processMessage({
        userId,
        messageText,
        conversationId: conversation.id,
        context: conversation.context,
      });

      // Format and send response
      await responseFormatter.sendResponse(event.replyToken, response, conversation);

      const duration = Date.now() - startTime;
      messageLogger.info('message_processed', {
        user_id: userId,
        conversation_id: conversation.id,
        response_type: response.type,
        duration_ms: duration,
      });

    } catch (error) {
      const duration = Date.now() - startTime;
      messageLogger.error('message_processing_failed', {
        user_id: userId,
        message_text: messageText.substring(0, 50),
        duration_ms: duration,
      }, error as Error);

      // Send error response to user
      await this.sendErrorResponse(event.replyToken, error as Error);
    }
  }

  async processPostback(event: PostbackEvent): Promise<void> {
    const startTime = Date.now();
    const userId = event.source.userId;
    const postbackData = event.postback.data;

    try {
      messageLogger.info('processing_postback', {
        user_id: userId,
        postback_data: postbackData,
        reply_token: event.replyToken,
      });

      // Parse postback data
      const data = this.parsePostbackData(postbackData);
      
      if (!data) {
        messageLogger.warn('invalid_postback_data', {
          user_id: userId,
          postback_data: postbackData,
        });
        return;
      }

      // Get conversation context
      const conversation = await conversationManager.getConversation(userId);
      if (!conversation) {
        messageLogger.warn('no_conversation_for_postback', {
          user_id: userId,
          postback_data: postbackData,
        });
        return;
      }

      // Process postback with LLM orchestrator
      const response = await llmOrchestrator.processPostback({
        userId,
        postbackData: data,
        conversationId: conversation.id,
        context: conversation.context,
      });

      // Format and send response
      await responseFormatter.sendResponse(event.replyToken, response, conversation);

      const duration = Date.now() - startTime;
      messageLogger.info('postback_processed', {
        user_id: userId,
        conversation_id: conversation.id,
        postback_type: data.type,
        duration_ms: duration,
      });

    } catch (error) {
      const duration = Date.now() - startTime;
      messageLogger.error('postback_processing_failed', {
        user_id: userId,
        postback_data: postbackData,
        duration_ms: duration,
      }, error as Error);

      // Send error response to user
      await this.sendErrorResponse(event.replyToken, error as Error);
    }
  }

  private parsePostbackData(data: string): any {
    try {
      // Parse JSON postback data
      return JSON.parse(data);
    } catch (error) {
      // Handle simple key-value postback data
      const parts = data.split('&');
      const result: any = {};
      
      for (const part of parts) {
        const [key, value] = part.split('=');
        if (key && value) {
          result[key] = decodeURIComponent(value);
        }
      }
      
      return Object.keys(result).length > 0 ? result : null;
    }
  }

  private async sendErrorResponse(replyToken: string, error: Error): Promise<void> {
    try {
      const { webhookHandler } = await import('../webhook/webhook-handler');
      
      await webhookHandler.client.replyMessage(replyToken, {
        type: 'text',
        text: 'Sorry, I encountered an error while processing your message. Please try again or describe your scooter problem in a different way.',
      });
    } catch (sendError) {
      messageLogger.error('failed_to_send_error_response', {
        original_error: error.message,
        send_error: (sendError as Error).message,
      }, sendError as Error);
    }
  }

  async processQuickReply(event: MessageEvent, quickReplyData: any): Promise<void> {
    const startTime = Date.now();
    const userId = event.source.userId;

    try {
      messageLogger.info('processing_quick_reply', {
        user_id: userId,
        quick_reply_data: quickReplyData,
        reply_token: event.replyToken,
      });

      // Get conversation context
      const conversation = await conversationManager.getConversation(userId);
      if (!conversation) {
        messageLogger.warn('no_conversation_for_quick_reply', {
          user_id: userId,
          quick_reply_data: quickReplyData,
        });
        return;
      }

      // Process quick reply with LLM orchestrator
      const response = await llmOrchestrator.processQuickReply({
        userId,
        quickReplyData,
        conversationId: conversation.id,
        context: conversation.context,
      });

      // Format and send response
      await responseFormatter.sendResponse(event.replyToken, response, conversation);

      const duration = Date.now() - startTime;
      messageLogger.info('quick_reply_processed', {
        user_id: userId,
        conversation_id: conversation.id,
        quick_reply_type: quickReplyData.type,
        duration_ms: duration,
      });

    } catch (error) {
      const duration = Date.now() - startTime;
      messageLogger.error('quick_reply_processing_failed', {
        user_id: userId,
        quick_reply_data: quickReplyData,
        duration_ms: duration,
      }, error as Error);

      // Send error response to user
      await this.sendErrorResponse(event.replyToken, error as Error);
    }
  }

  async processImageMessage(event: MessageEvent): Promise<void> {
    const userId = event.source.userId;
    
    messageLogger.info('image_message_received', {
      user_id: userId,
      message_id: event.message.id,
    });

    // For now, just acknowledge the image and ask for text description
    const { webhookHandler } = await import('../webhook/webhook-handler');
    
    await webhookHandler.client.replyMessage(event.replyToken, {
      type: 'text',
      text: 'I can see you sent an image! While I can\'t analyze images yet, please describe the scooter problem in text and I\'ll help you diagnose it.',
    });
  }

  async processStickerMessage(event: MessageEvent): Promise<void> {
    const userId = event.source.userId;
    
    messageLogger.info('sticker_message_received', {
      user_id: userId,
      message_id: event.message.id,
    });

    // Acknowledge the sticker and guide to text
    const { webhookHandler } = await import('../webhook/webhook-handler');
    
    await webhookHandler.client.replyMessage(event.replyToken, {
      type: 'text',
      text: 'Thanks for the sticker! 😊 To help with your scooter diagnosis, please describe the problem in text.',
    });
  }
}

// Singleton instance
export const messageProcessor = new MessageProcessor();

