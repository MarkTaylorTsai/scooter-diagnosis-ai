import { Session } from '../types';
export declare class SessionManagementService {
    private activeSessions;
    private sessionTimeouts;
    private sessionTimeout;
    createSession(userId: string, channel: string, initialText: string): Promise<Session>;
    getSession(sessionId: string): Promise<Session | null>;
    updateSession(sessionId: string, updates: Partial<Session>): Promise<void>;
    logSessionEvent(sessionId: string, eventType: string, payload: object): Promise<void>;
    closeSession(sessionId: string, finalData?: object): Promise<void>;
    getActiveSessions(): Promise<Session[]>;
    getSessionStats(): Promise<any>;
    private setupSessionTimeout;
    extendSession(sessionId: string): Promise<void>;
    cleanupExpiredSessions(): Promise<void>;
    clearAllSessions(): void;
}
export declare const sessionManagementService: SessionManagementService;
//# sourceMappingURL=session-management-service.d.ts.map