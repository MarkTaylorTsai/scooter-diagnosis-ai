import { Request, Response } from 'express';
import { Client, middleware, WebhookEvent, MessageEvent, TextEventMessage } from '@line/bot-sdk';
import { appConfig } from '../config';
import { messageProcessor } from '../services/message-processor';
import { webhookLogger } from '../utils/logger';
import crypto from 'crypto';

export class WebhookHandler {
  private client: Client;

  constructor() {
    this.client = new Client({
      channelAccessToken: appConfig.line.channelAccessToken,
      channelSecret: appConfig.line.channelSecret,
    });
  }

  async handleWebhook(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    
    try {
      webhookLogger.debug('webhook_received', {
        method: req.method,
        headers: this.sanitizeHeaders(req.headers),
        body_size: req.body?.length || 0,
      });

      // Validate HTTP method
      if (req.method !== 'POST') {
        webhookLogger.warn('invalid_method', { method: req.method });
        res.status(405).json({ error: 'Method not allowed' });
        return;
      }

      // Validate content type
      if (!req.headers['content-type']?.includes('application/json')) {
        webhookLogger.warn('invalid_content_type', { 
          content_type: req.headers['content-type'] 
        });
        res.status(400).json({ error: 'Invalid content type' });
        return;
      }

      // Validate signature
      const signature = req.headers['x-line-signature'] as string;
      if (!signature) {
        webhookLogger.warn('missing_signature');
        res.status(400).json({ error: 'Missing signature' });
        return;
      }

      if (!this.validateSignature(req.body, signature)) {
        webhookLogger.warn('invalid_signature');
        res.status(400).json({ error: 'Invalid signature' });
        return;
      }

      // Parse events
      const events: WebhookEvent[] = req.body.events || [];
      
      if (events.length === 0) {
        webhookLogger.debug('no_events');
        res.status(200).json({ message: 'No events to process' });
        return;
      }

      webhookLogger.info('processing_events', {
        event_count: events.length,
        event_types: events.map(e => e.type),
      });

      // Process events
      const results = await Promise.allSettled(
        events.map(event => this.processEvent(event))
      );

      // Log results
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      webhookLogger.info('events_processed', {
        total: events.length,
        successful,
        failed,
        duration_ms: Date.now() - startTime,
      });

      // Log any failures
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          webhookLogger.error('event_processing_failed', {
            event_index: index,
            event_type: events[index]?.type,
          }, result.reason);
        }
      });

      res.status(200).json({ 
        message: 'Events processed',
        processed: successful,
        failed: failed,
      });

    } catch (error) {
      const duration = Date.now() - startTime;
      webhookLogger.error('webhook_processing_failed', {
        duration_ms: duration,
        error: (error as Error).message,
      }, error as Error);
      
      res.status(500).json({ 
        error: 'Internal server error',
        message: 'Failed to process webhook',
      });
    }
  }

  private async processEvent(event: WebhookEvent): Promise<void> {
    try {
      webhookLogger.debug('processing_event', {
        event_type: event.type,
        source_type: event.source?.type,
        user_id: event.source?.userId,
        group_id: event.source?.groupId,
        room_id: event.source?.roomId,
      });

      switch (event.type) {
        case 'message':
          await this.handleMessageEvent(event as MessageEvent);
          break;
        case 'follow':
          await this.handleFollowEvent(event);
          break;
        case 'unfollow':
          await this.handleUnfollowEvent(event);
          break;
        case 'join':
          await this.handleJoinEvent(event);
          break;
        case 'leave':
          await this.handleLeaveEvent(event);
          break;
        case 'postback':
          await this.handlePostbackEvent(event);
          break;
        default:
          webhookLogger.debug('unhandled_event_type', {
            event_type: event.type,
          });
      }
    } catch (error) {
      webhookLogger.error('event_processing_error', {
        event_type: event.type,
        source_type: event.source?.type,
      }, error as Error);
      throw error;
    }
  }

  private async handleMessageEvent(event: MessageEvent): Promise<void> {
    const message = event.message;
    
    if (message.type === 'text') {
      const textMessage = message as TextEventMessage;
      
      webhookLogger.info('text_message_received', {
        user_id: event.source.userId,
        message_text: textMessage.text.substring(0, 100), // Truncate for logging
        reply_token: event.replyToken,
      });

      // Process the message
      await messageProcessor.processTextMessage(event, textMessage);
    } else {
      webhookLogger.debug('non_text_message', {
        message_type: message.type,
        user_id: event.source.userId,
      });

      // Handle other message types (images, stickers, etc.)
      await this.handleNonTextMessage(event);
    }
  }

  private async handleFollowEvent(event: WebhookEvent): Promise<void> {
    webhookLogger.info('user_followed', {
      user_id: event.source.userId,
    });

    // Send welcome message
    await this.client.replyMessage(event.replyToken, {
      type: 'text',
      text: 'Welcome to Scooter Diagnosis Bot! 🛵\n\nI can help you diagnose scooter problems. Just describe what\'s wrong with your scooter and I\'ll guide you through the diagnosis process.\n\nTry saying: "My scooter won\'t start" or "The engine is making strange noises"',
    });
  }

  private async handleUnfollowEvent(event: WebhookEvent): Promise<void> {
    webhookLogger.info('user_unfollowed', {
      user_id: event.source.userId,
    });
  }

  private async handleJoinEvent(event: WebhookEvent): Promise<void> {
    webhookLogger.info('bot_joined_group', {
      group_id: event.source.groupId,
    });

    // Send group welcome message
    await this.client.replyMessage(event.replyToken, {
      type: 'text',
      text: 'Hello! I\'m the Scooter Diagnosis Bot. I can help diagnose scooter problems for anyone in this group. Just mention me or send a message describing your scooter issue!',
    });
  }

  private async handleLeaveEvent(event: WebhookEvent): Promise<void> {
    webhookLogger.info('bot_left_group', {
      group_id: event.source.groupId,
    });
  }

  private async handlePostbackEvent(event: WebhookEvent): Promise<void> {
    webhookLogger.info('postback_received', {
      user_id: event.source.userId,
      postback_data: event.postback?.data,
    });

    // Handle postback data (e.g., quick reply selections)
    await messageProcessor.processPostback(event);
  }

  private async handleNonTextMessage(event: MessageEvent): Promise<void> {
    const message = event.message;
    
    let responseText = '';
    
    switch (message.type) {
      case 'image':
        responseText = 'I can see you sent an image! While I can\'t analyze images yet, you can describe the problem in text and I\'ll help diagnose it.';
        break;
      case 'sticker':
        responseText = 'Thanks for the sticker! 😊 To help with your scooter, please describe the problem in text.';
        break;
      case 'audio':
        responseText = 'I received your audio message! For now, please describe your scooter problem in text so I can help you better.';
        break;
      case 'video':
        responseText = 'I can see you sent a video! While I can\'t analyze videos yet, please describe the problem in text and I\'ll help diagnose it.';
        break;
      default:
        responseText = 'I received your message! To help with scooter diagnosis, please describe the problem in text.';
    }

    await this.client.replyMessage(event.replyToken, {
      type: 'text',
      text: responseText,
    });
  }

  private validateSignature(body: any, signature: string): boolean {
    try {
      const bodyString = JSON.stringify(body);
      const hash = crypto
        .createHmac('SHA256', appConfig.line.channelSecret)
        .update(bodyString, 'utf8')
        .digest('base64');

      return hash === signature;
    } catch (error) {
      webhookLogger.error('signature_validation_error', {}, error as Error);
      return false;
    }
  }

  private sanitizeHeaders(headers: any): any {
    const sanitized = { ...headers };
    
    // Remove sensitive headers
    delete sanitized['x-line-signature'];
    delete sanitized['authorization'];
    delete sanitized['cookie'];
    
    return sanitized;
  }

  async healthCheck(): Promise<{ healthy: boolean; error?: string }> {
    try {
      // Test LINE API connectivity
      const profile = await this.client.getProfile('U1234567890abcdef'); // Dummy user ID for testing
      return { healthy: true };
    } catch (error) {
      // Expected to fail with dummy user ID, but if it's a different error, report it
      if ((error as any).statusCode === 400) {
        return { healthy: true }; // API is working, just invalid user ID
      }
      return { healthy: false, error: (error as Error).message };
    }
  }
}

// Singleton instance
export const webhookHandler = new WebhookHandler();

