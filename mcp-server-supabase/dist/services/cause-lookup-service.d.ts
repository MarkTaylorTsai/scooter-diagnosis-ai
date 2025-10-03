import { Cause } from '../types';
export declare class CauseLookupService {
    private cache;
    private cacheTimeout;
    private cacheTimestamps;
    getCausesBySymptom(symptomId: string, limit?: number): Promise<Cause[]>;
    getCausesWithConfidence(symptomId: string, limit?: number): Promise<Cause[]>;
    getTopCauses(symptomId: string, limit?: number): Promise<Cause[]>;
    getCausesByCategory(symptomId: string, category: string, limit?: number): Promise<Cause[]>;
    getCausesWithHighProbability(symptomId: string, threshold?: number): Promise<Cause[]>;
    private getCachedResults;
    private setCachedResults;
    clearCache(): void;
    getCacheStats(): {
        size: number;
        keys: string[];
    };
}
export declare const causeLookupService: CauseLookupService;
//# sourceMappingURL=cause-lookup-service.d.ts.map