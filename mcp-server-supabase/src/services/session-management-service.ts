import { databaseService } from '../database/database-service';
import { Session } from '../types';
import { toolLogger } from '../utils/logger';

export class SessionManagementService {
  private activeSessions: Map<string, Session> = new Map();
  private sessionTimeouts: Map<string, NodeJS.Timeout> = new Map();
  private sessionTimeout: number = 30 * 60 * 1000; // 30 minutes

  async createSession(userId: string, channel: string, initialText: string): Promise<Session> {
    const startTime = Date.now();
    
    try {
      toolLogger.debug('session_creation_start', {
        user_id: userId,
        channel,
        initial_text: initialText.substring(0, 100), // Truncate for logging
      });

      // Create session in database
      const session = await databaseService.createSession(userId, channel, initialText);

      // Store in memory for quick access
      this.activeSessions.set(session.id, session);

      // Set up timeout for automatic cleanup
      this.setupSessionTimeout(session.id);

      // Log session creation event
      await databaseService.logSessionEvent(session.id, 'session_created', {
        user_id: userId,
        channel,
        initial_text: initialText,
      });

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('session_creation', { user_id: userId, channel }, duration, {
        session_id: session.id,
        user_id: session.user_id,
      });

      return session;
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('session_creation_failed', {
        user_id: userId,
        channel,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<Session | null> {
    try {
      // Check memory cache first
      const cachedSession = this.activeSessions.get(sessionId);
      if (cachedSession) {
        return cachedSession;
      }

      // If not in cache, it might be an old session
      toolLogger.debug('session_not_in_cache', {
        session_id: sessionId,
      });

      return null;
    } catch (error) {
      toolLogger.error('session_retrieval_failed', {
        session_id: sessionId,
      }, error as Error);
      throw error;
    }
  }

  async updateSession(sessionId: string, updates: Partial<Session>): Promise<void> {
    const startTime = Date.now();
    
    try {
      toolLogger.debug('session_update_start', {
        session_id: sessionId,
        updates,
      });

      // Update in memory
      const session = this.activeSessions.get(sessionId);
      if (session) {
        const updatedSession = { ...session, ...updates };
        this.activeSessions.set(sessionId, updatedSession);
      }

      // Log update event
      await databaseService.logSessionEvent(sessionId, 'session_updated', {
        updates,
        timestamp: new Date().toISOString(),
      });

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('session_update', { session_id: sessionId, updates }, duration, {
        session_id: sessionId,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('session_update_failed', {
        session_id: sessionId,
        updates,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async logSessionEvent(sessionId: string, eventType: string, payload: object): Promise<void> {
    const startTime = Date.now();
    
    try {
      toolLogger.debug('session_event_logging_start', {
        session_id: sessionId,
        event_type: eventType,
      });

      await databaseService.logSessionEvent(sessionId, eventType, payload);

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('session_event_logging', { session_id: sessionId, event_type: eventType }, duration, {
        session_id: sessionId,
        event_type: eventType,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('session_event_logging_failed', {
        session_id: sessionId,
        event_type: eventType,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async closeSession(sessionId: string, finalData: object = {}): Promise<void> {
    const startTime = Date.now();
    
    try {
      toolLogger.debug('session_closure_start', {
        session_id: sessionId,
        final_data: finalData,
      });

      // Close in database
      await databaseService.closeSession(sessionId, finalData);

      // Remove from memory
      this.activeSessions.delete(sessionId);

      // Clear timeout
      const timeout = this.sessionTimeouts.get(sessionId);
      if (timeout) {
        clearTimeout(timeout);
        this.sessionTimeouts.delete(sessionId);
      }

      // Log closure event
      await databaseService.logSessionEvent(sessionId, 'session_closed', {
        final_data: finalData,
        timestamp: new Date().toISOString(),
      });

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('session_closure', { session_id: sessionId, final_data: finalData }, duration, {
        session_id: sessionId,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('session_closure_failed', {
        session_id: sessionId,
        final_data: finalData,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async getActiveSessions(): Promise<Session[]> {
    try {
      return Array.from(this.activeSessions.values());
    } catch (error) {
      toolLogger.error('active_sessions_retrieval_failed', {}, error as Error);
      throw error;
    }
  }

  async getSessionStats(): Promise<any> {
    try {
      const activeSessions = this.activeSessions.size;
      const timeouts = this.sessionTimeouts.size;

      return {
        active_sessions: activeSessions,
        timeouts: timeouts,
        session_timeout_minutes: this.sessionTimeout / (60 * 1000),
        memory_usage: {
          sessions: activeSessions,
          timeouts: timeouts,
        },
      };
    } catch (error) {
      toolLogger.error('session_stats_failed', {}, error as Error);
      throw error;
    }
  }

  private setupSessionTimeout(sessionId: string): void {
    // Clear existing timeout if any
    const existingTimeout = this.sessionTimeouts.get(sessionId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    // Set new timeout
    const timeout = setTimeout(async () => {
      try {
        toolLogger.info('session_timeout_triggered', {
          session_id: sessionId,
        });

        // Close session due to timeout
        await this.closeSession(sessionId, {
          closure_reason: 'timeout',
          timeout_minutes: this.sessionTimeout / (60 * 1000),
        });
      } catch (error) {
        toolLogger.error('session_timeout_cleanup_failed', {
          session_id: sessionId,
        }, error as Error);
      }
    }, this.sessionTimeout);

    this.sessionTimeouts.set(sessionId, timeout);
  }

  async extendSession(sessionId: string): Promise<void> {
    try {
      toolLogger.debug('session_extension_start', {
        session_id: sessionId,
      });

      // Reset timeout
      this.setupSessionTimeout(sessionId);

      // Log extension event
      await this.logSessionEvent(sessionId, 'session_extended', {
        timestamp: new Date().toISOString(),
        timeout_minutes: this.sessionTimeout / (60 * 1000),
      });

      toolLogger.debug('session_extended', {
        session_id: sessionId,
      });
    } catch (error) {
      toolLogger.error('session_extension_failed', {
        session_id: sessionId,
      }, error as Error);
      throw error;
    }
  }

  async cleanupExpiredSessions(): Promise<void> {
    try {
      const now = Date.now();
      const expiredSessions: string[] = [];

      for (const [sessionId, session] of this.activeSessions.entries()) {
        const sessionAge = now - session.created_at.getTime();
        if (sessionAge > this.sessionTimeout) {
          expiredSessions.push(sessionId);
        }
      }

      for (const sessionId of expiredSessions) {
        try {
          await this.closeSession(sessionId, {
            closure_reason: 'cleanup',
            cleanup_timestamp: new Date().toISOString(),
          });
        } catch (error) {
          toolLogger.error('session_cleanup_failed', {
            session_id: sessionId,
          }, error as Error);
        }
      }

      if (expiredSessions.length > 0) {
        toolLogger.info('expired_sessions_cleaned', {
          expired_count: expiredSessions.length,
          session_ids: expiredSessions,
        });
      }
    } catch (error) {
      toolLogger.error('session_cleanup_failed', {}, error as Error);
      throw error;
    }
  }

  clearAllSessions(): void {
    try {
      // Clear all timeouts
      for (const timeout of this.sessionTimeouts.values()) {
        clearTimeout(timeout);
      }
      this.sessionTimeouts.clear();

      // Clear all sessions
      this.activeSessions.clear();

      toolLogger.info('all_sessions_cleared');
    } catch (error) {
      toolLogger.error('clear_all_sessions_failed', {}, error as Error);
      throw error;
    }
  }
}

// Singleton instance
export const sessionManagementService = new SessionManagementService();
