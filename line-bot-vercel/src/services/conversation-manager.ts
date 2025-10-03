import { mcpClient } from './mcp-client';
import { conversationLogger } from '../utils/logger';

export interface Conversation {
  id: string;
  userId: string;
  channel: string;
  status: 'active' | 'completed' | 'abandoned';
  context: ConversationContext;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationContext {
  currentSymptom?: any;
  currentQuestion?: any;
  currentCauses?: any[];
  answers: ConversationAnswer[];
  lastIntent?: any;
  lastResponse?: any;
  timestamp?: string;
}

export interface ConversationAnswer {
  questionId: string;
  answer: string;
  timestamp: Date;
}

export class ConversationManager {
  private conversations: Map<string, Conversation> = new Map();
  private sessionTimeouts: Map<string, NodeJS.Timeout> = new Map();
  private sessionTimeout: number = 30 * 60 * 1000; // 30 minutes

  async getOrCreateConversation(userId: string, options: { channel: string; initialMessage: string }): Promise<Conversation> {
    try {
      // Check if conversation exists
      let conversation = this.conversations.get(userId);
      
      if (conversation && conversation.status === 'active') {
        conversationLogger.debug('existing_conversation_found', {
          user_id: userId,
          conversation_id: conversation.id,
        });
        
        // Extend session timeout
        this.extendSessionTimeout(userId);
        return conversation;
      }

      // Create new conversation
      conversationLogger.info('creating_new_conversation', {
        user_id: userId,
        channel: options.channel,
        initial_message: options.initialMessage.substring(0, 100),
      });

      // Create session in MCP server
      const session = await mcpClient.createSession({
        user_id: userId,
        channel: options.channel,
        initial_text: options.initialMessage,
      });

      conversation = {
        id: session.session_id,
        userId,
        channel: options.channel,
        status: 'active',
        context: {
          answers: [],
        },
        createdAt: new Date(session.created_at),
        updatedAt: new Date(session.updated_at),
      };

      // Store conversation
      this.conversations.set(userId, conversation);
      
      // Set up session timeout
      this.setupSessionTimeout(userId);

      // Log session creation event
      await mcpClient.logSessionEvent({
        session_id: conversation.id,
        event_type: 'conversation_created',
        payload: {
          user_id: userId,
          channel: options.channel,
          initial_message: options.initialMessage,
        },
      });

      conversationLogger.info('conversation_created', {
        user_id: userId,
        conversation_id: conversation.id,
        session_id: session.session_id,
      });

      return conversation;

    } catch (error) {
      conversationLogger.error('conversation_creation_failed', {
        user_id: userId,
        channel: options.channel,
      }, error as Error);
      throw error;
    }
  }

  async getConversation(userId: string): Promise<Conversation | null> {
    return this.conversations.get(userId) || null;
  }

  async updateContext(conversationId: string, updates: Partial<ConversationContext>): Promise<void> {
    try {
      const conversation = Array.from(this.conversations.values())
        .find(c => c.id === conversationId);
      
      if (!conversation) {
        conversationLogger.warn('conversation_not_found_for_update', {
          conversation_id: conversationId,
        });
        return;
      }

      // Update context
      conversation.context = {
        ...conversation.context,
        ...updates,
      };
      conversation.updatedAt = new Date();

      // Log context update event
      await mcpClient.logSessionEvent({
        session_id: conversationId,
        event_type: 'context_updated',
        payload: {
          updates,
          timestamp: new Date().toISOString(),
        },
      });

      conversationLogger.debug('context_updated', {
        conversation_id: conversationId,
        user_id: conversation.userId,
        updates: Object.keys(updates),
      });

    } catch (error) {
      conversationLogger.error('context_update_failed', {
        conversation_id: conversationId,
      }, error as Error);
      throw error;
    }
  }

  async addAnswer(conversationId: string, questionId: string, answer: string): Promise<void> {
    try {
      const conversation = Array.from(this.conversations.values())
        .find(c => c.id === conversationId);
      
      if (!conversation) {
        conversationLogger.warn('conversation_not_found_for_answer', {
          conversation_id: conversationId,
        });
        return;
      }

      // Add answer to context
      conversation.context.answers.push({
        questionId,
        answer,
        timestamp: new Date(),
      });
      conversation.updatedAt = new Date();

      // Log answer event
      await mcpClient.logSessionEvent({
        session_id: conversationId,
        event_type: 'answer_provided',
        payload: {
          question_id: questionId,
          answer,
          timestamp: new Date().toISOString(),
        },
      });

      conversationLogger.info('answer_added', {
        conversation_id: conversationId,
        user_id: conversation.userId,
        question_id: questionId,
        answer: answer.substring(0, 50),
      });

    } catch (error) {
      conversationLogger.error('answer_addition_failed', {
        conversation_id: conversationId,
      }, error as Error);
      throw error;
    }
  }

  async completeConversation(conversationId: string, finalData: any = {}): Promise<void> {
    try {
      const conversation = Array.from(this.conversations.values())
        .find(c => c.id === conversationId);
      
      if (!conversation) {
        conversationLogger.warn('conversation_not_found_for_completion', {
          conversation_id: conversationId,
        });
        return;
      }

      // Update conversation status
      conversation.status = 'completed';
      conversation.updatedAt = new Date();

      // Clear session timeout
      const timeout = this.sessionTimeouts.get(conversation.userId);
      if (timeout) {
        clearTimeout(timeout);
        this.sessionTimeouts.delete(conversation.userId);
      }

      // Close session in MCP server
      await mcpClient.closeSession({
        session_id: conversationId,
        final_data: {
          status: 'completed',
          completion_reason: 'user_satisfied',
          final_data,
          completed_at: new Date().toISOString(),
        },
      });

      conversationLogger.info('conversation_completed', {
        conversation_id: conversationId,
        user_id: conversation.userId,
        final_data,
      });

    } catch (error) {
      conversationLogger.error('conversation_completion_failed', {
        conversation_id: conversationId,
      }, error as Error);
      throw error;
    }
  }

  async abandonConversation(conversationId: string, reason: string = 'user_abandoned'): Promise<void> {
    try {
      const conversation = Array.from(this.conversations.values())
        .find(c => c.id === conversationId);
      
      if (!conversation) {
        conversationLogger.warn('conversation_not_found_for_abandonment', {
          conversation_id: conversationId,
        });
        return;
      }

      // Update conversation status
      conversation.status = 'abandoned';
      conversation.updatedAt = new Date();

      // Clear session timeout
      const timeout = this.sessionTimeouts.get(conversation.userId);
      if (timeout) {
        clearTimeout(timeout);
        this.sessionTimeouts.delete(conversation.userId);
      }

      // Close session in MCP server
      await mcpClient.closeSession({
        session_id: conversationId,
        final_data: {
          status: 'abandoned',
          abandonment_reason: reason,
          abandoned_at: new Date().toISOString(),
        },
      });

      conversationLogger.info('conversation_abandoned', {
        conversation_id: conversationId,
        user_id: conversation.userId,
        reason,
      });

    } catch (error) {
      conversationLogger.error('conversation_abandonment_failed', {
        conversation_id: conversationId,
      }, error as Error);
      throw error;
    }
  }

  private setupSessionTimeout(userId: string): void {
    // Clear existing timeout if any
    const existingTimeout = this.sessionTimeouts.get(userId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    // Set new timeout
    const timeout = setTimeout(async () => {
      try {
        conversationLogger.info('session_timeout_triggered', {
          user_id: userId,
        });

        const conversation = this.conversations.get(userId);
        if (conversation) {
          await this.abandonConversation(conversation.id, 'timeout');
        }
      } catch (error) {
        conversationLogger.error('session_timeout_cleanup_failed', {
          user_id: userId,
        }, error as Error);
      }
    }, this.sessionTimeout);

    this.sessionTimeouts.set(userId, timeout);
  }

  private extendSessionTimeout(userId: string): void {
    this.setupSessionTimeout(userId);
  }

  async getActiveConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .filter(c => c.status === 'active');
  }

  async getConversationStats(): Promise<any> {
    const conversations = Array.from(this.conversations.values());
    
    return {
      total: conversations.length,
      active: conversations.filter(c => c.status === 'active').length,
      completed: conversations.filter(c => c.status === 'completed').length,
      abandoned: conversations.filter(c => c.status === 'abandoned').length,
      timeouts: this.sessionTimeouts.size,
    };
  }

  async cleanupExpiredConversations(): Promise<void> {
    const now = Date.now();
    const expiredConversations: string[] = [];

    for (const [userId, conversation] of this.conversations.entries()) {
      const conversationAge = now - conversation.updatedAt.getTime();
      if (conversationAge > this.sessionTimeout) {
        expiredConversations.push(userId);
      }
    }

    for (const userId of expiredConversations) {
      try {
        const conversation = this.conversations.get(userId);
        if (conversation) {
          await this.abandonConversation(conversation.id, 'cleanup');
        }
      } catch (error) {
        conversationLogger.error('conversation_cleanup_failed', {
          user_id: userId,
        }, error as Error);
      }
    }

    if (expiredConversations.length > 0) {
      conversationLogger.info('expired_conversations_cleaned', {
        expired_count: expiredConversations.length,
        user_ids: expiredConversations,
      });
    }
  }
}

// Singleton instance
export const conversationManager = new ConversationManager();

