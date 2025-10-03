"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.symptomSearchService = exports.SymptomSearchService = void 0;
const database_service_1 = require("../database/database-service");
const logger_1 = require("../utils/logger");
class SymptomSearchService {
    cache = new Map();
    cacheTimeout = 5 * 60 * 1000;
    cacheTimestamps = new Map();
    async searchSymptoms(query, lang = 'en', limit = 10) {
        const startTime = Date.now();
        const cacheKey = `${query}:${lang}:${limit}`;
        try {
            logger_1.toolLogger.debug('symptom_search_start', {
                query,
                lang,
                limit,
            });
            const cached = this.getCachedResults(cacheKey);
            if (cached) {
                logger_1.toolLogger.debug('symptom_search_cache_hit', {
                    query,
                    lang,
                    limit,
                    results_count: cached.length,
                });
                return cached;
            }
            const results = await database_service_1.databaseService.searchSymptoms(query, lang, limit);
            this.setCachedResults(cacheKey, results);
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('symptom_search', { query, lang, limit }, duration, {
                results_count: results.length,
                cache_hit: false,
            });
            return results;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('symptom_search_failed', {
                query,
                lang,
                limit,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async searchSymptomsWithFallback(query, lang = 'en', limit = 10) {
        try {
            const results = await this.searchSymptoms(query, lang, limit);
            if (results.length > 0) {
                return results;
            }
            const simplifiedQuery = this.simplifyQuery(query);
            if (simplifiedQuery !== query) {
                logger_1.toolLogger.debug('symptom_search_fallback', {
                    original_query: query,
                    simplified_query: simplifiedQuery,
                });
                const fallbackResults = await this.searchSymptoms(simplifiedQuery, lang, limit);
                if (fallbackResults.length > 0) {
                    return fallbackResults;
                }
            }
            const variations = this.generateQueryVariations(query);
            for (const variation of variations) {
                const variationResults = await this.searchSymptoms(variation, lang, limit);
                if (variationResults.length > 0) {
                    logger_1.toolLogger.debug('symptom_search_variation_success', {
                        original_query: query,
                        variation,
                        results_count: variationResults.length,
                    });
                    return variationResults;
                }
            }
            return [];
        }
        catch (error) {
            logger_1.toolLogger.error('symptom_search_fallback_failed', {
                query,
                lang,
                limit,
            }, error);
            throw error;
        }
    }
    simplifyQuery(query) {
        const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
        const words = query.toLowerCase().split(/\s+/);
        const filteredWords = words.filter(word => word.length > 2 && !stopWords.includes(word));
        return filteredWords.join(' ');
    }
    generateQueryVariations(query) {
        const variations = [];
        const words = query.toLowerCase().split(/\s+/);
        for (let i = 0; i < words.length; i++) {
            const variation = words.filter((_, index) => index !== i).join(' ');
            if (variation.length > 0) {
                variations.push(variation);
            }
        }
        const synonyms = {
            'start': ['turn on', 'begin', 'ignite'],
            'run': ['operate', 'work', 'function'],
            'stop': ['halt', 'cease', 'end'],
            'brake': ['braking', 'brakes'],
            'engine': ['motor', 'powerplant'],
            'battery': ['power', 'charge'],
            'light': ['lights', 'illumination'],
            'noise': ['sound', 'sound'],
            'problem': ['issue', 'trouble', 'fault'],
            'work': ['function', 'operate'],
            'broken': ['damaged', 'faulty', 'defective'],
        };
        for (const word of words) {
            if (synonyms[word]) {
                for (const synonym of synonyms[word]) {
                    const variation = query.toLowerCase().replace(word, synonym);
                    if (variation !== query.toLowerCase()) {
                        variations.push(variation);
                    }
                }
            }
        }
        return variations.slice(0, 5);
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
        logger_1.toolLogger.info('symptom_search_cache_cleared');
    }
    getCacheStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys()),
        };
    }
}
exports.SymptomSearchService = SymptomSearchService;
exports.symptomSearchService = new SymptomSearchService();
//# sourceMappingURL=symptom-search-service.js.map