export interface SymptomCandidate {
    symptom_id: string;
    name: string;
    description: string;
    category: string;
    severity: number;
    confidence: number;
}
export interface Cause {
    cause_id: string;
    name: string;
    description: string;
    prior: number;
}
export interface Question {
    id: string;
    text: string;
    type: string;
    answers: Answer[];
}
export interface Answer {
    key: string;
    text: string;
    next_question_id?: string;
    points_to_cause_id?: string;
    evidence_score: number;
}
export interface Resolution {
    id: string;
    title: string;
    steps: string;
    estimated_labor_minutes: number;
    estimated_cost_min: number;
    estimated_cost_max: number;
    currency: string;
    parts: Part[];
}
export interface Part {
    part_id: string;
    sku: string;
    name: string;
    unit_cost: number;
    qty: number;
}
export interface Session {
    id: string;
    user_id: string;
    channel: string;
    initial_user_text: string;
    created_at: Date;
    updated_at: Date;
}
export interface SymptomSearchParams {
    query: string;
    language?: string;
    limit?: number;
}
export interface CauseLookupParams {
    symptom_id: string;
    limit?: number;
}
export interface GetNextQuestionParams {
    symptom_id: string;
    causes: string[];
    context?: object;
}
export interface GetAnswersParams {
    question_id: string;
}
export interface GetResolutionParams {
    cause_id: string;
}
export interface CreateSessionParams {
    user_id: string;
    channel: string;
    initial_text: string;
}
export interface LogSessionEventParams {
    session_id: string;
    event_type: string;
    payload: object;
}
export interface CloseSessionParams {
    session_id: string;
    final_data?: object;
}
export interface DatabaseService {
    searchSymptoms(query: string, lang?: string, limit?: number): Promise<SymptomCandidate[]>;
    getCausesBySymptom(symptomId: string, limit?: number): Promise<Cause[]>;
    getNextQuestion(symptomId: string, causes: string[], context?: object): Promise<Question>;
    getAnswers(questionId: string): Promise<Answer[]>;
    getResolution(causeId: string): Promise<Resolution>;
    createSession(userId: string, channel: string, initialText: string): Promise<Session>;
    logSessionEvent(sessionId: string, eventType: string, payload: object): Promise<void>;
    closeSession(sessionId: string, finalData?: object): Promise<void>;
}
export interface DatabaseError extends Error {
    code?: string;
    details?: string;
    hint?: string;
}
export interface ValidationError extends Error {
    field?: string;
    value?: any;
}
export interface CacheEntry<T> {
    value: T;
    timestamp: number;
    ttl: number;
}
export interface LogEntry {
    level: string;
    message: string;
    timestamp: string;
    service: string;
    metadata?: object;
    error?: Error;
}
export interface AppConfig {
    server: {
        port: number;
        host: string;
        nodeEnv: string;
    };
    supabase: {
        url: string;
        serviceRoleKey: string;
        anonKey: string;
    };
    mcp: {
        serverName: string;
        version: string;
        authToken: string;
    };
    redis: {
        url: string;
        host: string;
        port: number;
        password: string;
        db: number;
    };
    logging: {
        level: string;
        format: string;
        enableConsole: boolean;
        enableFile: boolean;
        filePath: string;
    };
    cache: {
        ttl: number;
        maxSize: number;
        enableRedis: boolean;
    };
    session: {
        timeout: number;
        cleanupInterval: number;
    };
    database: {
        connectionTimeout: number;
        queryTimeout: number;
        maxConnections: number;
    };
    security: {
        enableCors: boolean;
        corsOrigin: string;
        enableHelmet: boolean;
        rateLimitWindow: number;
        rateLimitMax: number;
    };
}
//# sourceMappingURL=index.d.ts.map