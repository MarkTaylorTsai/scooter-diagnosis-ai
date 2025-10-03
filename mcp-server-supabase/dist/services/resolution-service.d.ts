import { Resolution } from '../types';
export declare class ResolutionService {
    private cache;
    private cacheTimeout;
    private cacheTimestamps;
    getResolution(causeId: string): Promise<Resolution>;
    getResolutionWithCostBreakdown(causeId: string): Promise<Resolution & {
        costBreakdown: any;
    }>;
    private calculateCostBreakdown;
    private calculateLaborCost;
    getResolutionWithPartsAvailability(causeId: string): Promise<Resolution & {
        partsAvailability: any;
    }>;
    getResolutionWithDifficulty(causeId: string): Promise<Resolution & {
        difficulty: any;
    }>;
    private calculateDifficulty;
    private getLaborDifficulty;
    private getPartsDifficulty;
    getResolutionSummary(causeId: string): Promise<any>;
    private getCachedResults;
    private setCachedResults;
    clearCache(): void;
    getCacheStats(): {
        size: number;
        keys: string[];
    };
}
export declare const resolutionService: ResolutionService;
//# sourceMappingURL=resolution-service.d.ts.map