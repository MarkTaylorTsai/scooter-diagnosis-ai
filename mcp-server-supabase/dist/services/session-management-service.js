"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sessionManagementService = exports.SessionManagementService = void 0;
const database_service_1 = require("../database/database-service");
const logger_1 = require("../utils/logger");
class SessionManagementService {
    activeSessions = new Map();
    sessionTimeouts = new Map();
    sessionTimeout = 30 * 60 * 1000;
    async createSession(userId, channel, initialText) {
        const startTime = Date.now();
        try {
            logger_1.toolLogger.debug('session_creation_start', {
                user_id: userId,
                channel,
                initial_text: initialText.substring(0, 100),
            });
            const session = await database_service_1.databaseService.createSession(userId, channel, initialText);
            this.activeSessions.set(session.id, session);
            this.setupSessionTimeout(session.id);
            await database_service_1.databaseService.logSessionEvent(session.id, 'session_created', {
                user_id: userId,
                channel,
                initial_text: initialText,
            });
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('session_creation', { user_id: userId, channel }, duration, {
                session_id: session.id,
                user_id: session.user_id,
            });
            return session;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('session_creation_failed', {
                user_id: userId,
                channel,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getSession(sessionId) {
        try {
            const cachedSession = this.activeSessions.get(sessionId);
            if (cachedSession) {
                return cachedSession;
            }
            logger_1.toolLogger.debug('session_not_in_cache', {
                session_id: sessionId,
            });
            return null;
        }
        catch (error) {
            logger_1.toolLogger.error('session_retrieval_failed', {
                session_id: sessionId,
            }, error);
            throw error;
        }
    }
    async updateSession(sessionId, updates) {
        const startTime = Date.now();
        try {
            logger_1.toolLogger.debug('session_update_start', {
                session_id: sessionId,
                updates,
            });
            const session = this.activeSessions.get(sessionId);
            if (session) {
                const updatedSession = { ...session, ...updates };
                this.activeSessions.set(sessionId, updatedSession);
            }
            await database_service_1.databaseService.logSessionEvent(sessionId, 'session_updated', {
                updates,
                timestamp: new Date().toISOString(),
            });
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('session_update', { session_id: sessionId, updates }, duration, {
                session_id: sessionId,
            });
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('session_update_failed', {
                session_id: sessionId,
                updates,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async logSessionEvent(sessionId, eventType, payload) {
        const startTime = Date.now();
        try {
            logger_1.toolLogger.debug('session_event_logging_start', {
                session_id: sessionId,
                event_type: eventType,
            });
            await database_service_1.databaseService.logSessionEvent(sessionId, eventType, payload);
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('session_event_logging', { session_id: sessionId, event_type: eventType }, duration, {
                session_id: sessionId,
                event_type: eventType,
            });
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('session_event_logging_failed', {
                session_id: sessionId,
                event_type: eventType,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async closeSession(sessionId, finalData = {}) {
        const startTime = Date.now();
        try {
            logger_1.toolLogger.debug('session_closure_start', {
                session_id: sessionId,
                final_data: finalData,
            });
            await database_service_1.databaseService.closeSession(sessionId, finalData);
            this.activeSessions.delete(sessionId);
            const timeout = this.sessionTimeouts.get(sessionId);
            if (timeout) {
                clearTimeout(timeout);
                this.sessionTimeouts.delete(sessionId);
            }
            await database_service_1.databaseService.logSessionEvent(sessionId, 'session_closed', {
                final_data: finalData,
                timestamp: new Date().toISOString(),
            });
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('session_closure', { session_id: sessionId, final_data: finalData }, duration, {
                session_id: sessionId,
            });
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('session_closure_failed', {
                session_id: sessionId,
                final_data: finalData,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getActiveSessions() {
        try {
            return Array.from(this.activeSessions.values());
        }
        catch (error) {
            logger_1.toolLogger.error('active_sessions_retrieval_failed', {}, error);
            throw error;
        }
    }
    async getSessionStats() {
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
        }
        catch (error) {
            logger_1.toolLogger.error('session_stats_failed', {}, error);
            throw error;
        }
    }
    setupSessionTimeout(sessionId) {
        const existingTimeout = this.sessionTimeouts.get(sessionId);
        if (existingTimeout) {
            clearTimeout(existingTimeout);
        }
        const timeout = setTimeout(async () => {
            try {
                logger_1.toolLogger.info('session_timeout_triggered', {
                    session_id: sessionId,
                });
                await this.closeSession(sessionId, {
                    closure_reason: 'timeout',
                    timeout_minutes: this.sessionTimeout / (60 * 1000),
                });
            }
            catch (error) {
                logger_1.toolLogger.error('session_timeout_cleanup_failed', {
                    session_id: sessionId,
                }, error);
            }
        }, this.sessionTimeout);
        this.sessionTimeouts.set(sessionId, timeout);
    }
    async extendSession(sessionId) {
        try {
            logger_1.toolLogger.debug('session_extension_start', {
                session_id: sessionId,
            });
            this.setupSessionTimeout(sessionId);
            await this.logSessionEvent(sessionId, 'session_extended', {
                timestamp: new Date().toISOString(),
                timeout_minutes: this.sessionTimeout / (60 * 1000),
            });
            logger_1.toolLogger.debug('session_extended', {
                session_id: sessionId,
            });
        }
        catch (error) {
            logger_1.toolLogger.error('session_extension_failed', {
                session_id: sessionId,
            }, error);
            throw error;
        }
    }
    async cleanupExpiredSessions() {
        try {
            const now = Date.now();
            const expiredSessions = [];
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
                }
                catch (error) {
                    logger_1.toolLogger.error('session_cleanup_failed', {
                        session_id: sessionId,
                    }, error);
                }
            }
            if (expiredSessions.length > 0) {
                logger_1.toolLogger.info('expired_sessions_cleaned', {
                    expired_count: expiredSessions.length,
                    session_ids: expiredSessions,
                });
            }
        }
        catch (error) {
            logger_1.toolLogger.error('session_cleanup_failed', {}, error);
            throw error;
        }
    }
    clearAllSessions() {
        try {
            for (const timeout of this.sessionTimeouts.values()) {
                clearTimeout(timeout);
            }
            this.sessionTimeouts.clear();
            this.activeSessions.clear();
            logger_1.toolLogger.info('all_sessions_cleared');
        }
        catch (error) {
            logger_1.toolLogger.error('clear_all_sessions_failed', {}, error);
            throw error;
        }
    }
}
exports.SessionManagementService = SessionManagementService;
exports.sessionManagementService = new SessionManagementService();
//# sourceMappingURL=session-management-service.js.map