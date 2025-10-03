import { SymptomCandidate } from '../types';
export declare class SymptomSearchService {
    private cache;
    private cacheTimeout;
    private cacheTimestamps;
    searchSymptoms(query: string, lang?: string, limit?: number): Promise<SymptomCandidate[]>;
    searchSymptomsWithFallback(query: string, lang?: string, limit?: number): Promise<SymptomCandidate[]>;
    private simplifyQuery;
    private generateQueryVariations;
    private getCachedResults;
    private setCachedResults;
    clearCache(): void;
    getCacheStats(): {
        size: number;
        keys: string[];
    };
}
export declare const symptomSearchService: SymptomSearchService;
//# sourceMappingURL=symptom-search-service.d.ts.map