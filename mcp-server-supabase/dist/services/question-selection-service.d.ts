import { Question, Answer } from '../types';
export declare class QuestionSelectionService {
    private cache;
    private cacheTimeout;
    private cacheTimestamps;
    getNextQuestion(symptomId: string, causes: string[], context?: object): Promise<Question>;
    getAnswers(questionId: string): Promise<Answer[]>;
    getQuestionWithDiscriminatoryPower(symptomId: string, causes: string[], context?: object): Promise<Question>;
    private calculateDiscriminatoryPower;
    getQuestionByType(symptomId: string, questionType: string, causes: string[], context?: object): Promise<Question | null>;
    getQuestionWithContext(symptomId: string, causes: string[], context?: object): Promise<Question>;
    private getCachedResults;
    private setCachedResults;
    clearCache(): void;
    getCacheStats(): {
        size: number;
        keys: string[];
    };
}
export declare const questionSelectionService: QuestionSelectionService;
//# sourceMappingURL=question-selection-service.d.ts.map