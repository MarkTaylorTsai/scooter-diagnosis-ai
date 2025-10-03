"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.causeLookupService = exports.CauseLookupService = void 0;
const database_service_1 = require("../database/database-service");
const logger_1 = require("../utils/logger");
class CauseLookupService {
    cache = new Map();
    cacheTimeout = 10 * 60 * 1000;
    cacheTimestamps = new Map();
    async getCausesBySymptom(symptomId, limit = 10) {
        const startTime = Date.now();
        const cacheKey = `${symptomId}:${limit}`;
        try {
            logger_1.toolLogger.debug('cause_lookup_start', {
                symptom_id: symptomId,
                limit,
            });
            const cached = this.getCachedResults(cacheKey);
            if (cached) {
                logger_1.toolLogger.debug('cause_lookup_cache_hit', {
                    symptom_id: symptomId,
                    limit,
                    results_count: cached.length,
                });
                return cached;
            }
            const results = await database_service_1.databaseService.getCausesBySymptom(symptomId, limit);
            this.setCachedResults(cacheKey, results);
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('cause_lookup', { symptom_id: symptomId, limit }, duration, {
                results_count: results.length,
                cache_hit: false,
            });
            return results;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('cause_lookup_failed', {
                symptom_id: symptomId,
                limit,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getCausesWithConfidence(symptomId, limit = 10) {
        try {
            const causes = await this.getCausesBySymptom(symptomId, limit);
            return causes.sort((a, b) => b.prior - a.prior);
        }
        catch (error) {
            logger_1.toolLogger.error('cause_lookup_confidence_failed', {
                symptom_id: symptomId,
                limit,
            }, error);
            throw error;
        }
    }
    async getTopCauses(symptomId, limit = 5) {
        try {
            const causes = await this.getCausesWithConfidence(symptomId, limit);
            return causes.filter(cause => cause.prior > 0.1);
        }
        catch (error) {
            logger_1.toolLogger.error('cause_lookup_top_failed', {
                symptom_id: symptomId,
                limit,
            }, error);
            throw error;
        }
    }
    async getCausesByCategory(symptomId, category, limit = 10) {
        try {
            const causes = await this.getCausesBySymptom(symptomId, limit);
            return causes.filter(cause => cause.name.toLowerCase().includes(category.toLowerCase()) ||
                cause.description.toLowerCase().includes(category.toLowerCase()));
        }
        catch (error) {
            logger_1.toolLogger.error('cause_lookup_category_failed', {
                symptom_id: symptomId,
                category,
                limit,
            }, error);
            throw error;
        }
    }
    async getCausesWithHighProbability(symptomId, threshold = 0.5) {
        try {
            const causes = await this.getCausesBySymptom(symptomId, 20);
            return causes.filter(cause => cause.prior >= threshold);
        }
        catch (error) {
            logger_1.toolLogger.error('cause_lookup_high_probability_failed', {
                symptom_id: symptomId,
                threshold,
            }, error);
            throw error;
        }
    }
    getCachedResults(cacheKey) {
        const timestamp = this.cacheTimestamps.get(cacheKey);
        if (!timestamp || Date.now() - timestamp > this.cacheTimeout) {
            this.cache.delete(cacheKey);
            this.cacheTimestamps.delete(cacheKey);
            return null;
        }
        return this.cache.get(cacheKey) || null;
    }
    setCachedResults(cacheKey, results) {
        this.cache.set(cacheKey, results);
        this.cacheTimestamps.set(cacheKey, Date.now());
    }
    clearCache() {
        this.cache.clear();
        this.cacheTimestamps.clear();
        logger_1.toolLogger.info('cause_lookup_cache_cleared');
    }
    getCacheStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys()),
        };
    }
}
exports.CauseLookupService = CauseLookupService;
exports.causeLookupService = new CauseLookupService();
//# sourceMappingURL=cause-lookup-service.js.map