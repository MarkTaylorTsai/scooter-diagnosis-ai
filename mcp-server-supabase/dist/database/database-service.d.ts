import { SymptomCandidate, Cause, Question, Answer, Resolution, Session } from '../types';
export declare class DatabaseService {
    private client;
    constructor();
    searchSymptoms(query: string, lang?: string, limit?: number): Promise<SymptomCandidate[]>;
    getCausesBySymptom(symptomId: string, limit?: number): Promise<Cause[]>;
    getNextQuestion(symptomId: string, causes: string[], context?: object): Promise<Question>;
    getAnswers(questionId: string): Promise<Answer[]>;
    getResolution(causeId: string): Promise<Resolution>;
    createSession(userId: string, channel: string, initialText: string): Promise<Session>;
    logSessionEvent(sessionId: string, eventType: string, payload: object): Promise<void>;
    closeSession(sessionId: string, finalData: object): Promise<void>;
}
export declare const databaseService: DatabaseService;
//# sourceMappingURL=database-service.d.ts.map