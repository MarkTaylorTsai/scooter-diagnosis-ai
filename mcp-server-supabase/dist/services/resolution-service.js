"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolutionService = exports.ResolutionService = void 0;
const database_service_1 = require("../database/database-service");
const logger_1 = require("../utils/logger");
class ResolutionService {
    cache = new Map();
    cacheTimeout = 15 * 60 * 1000;
    cacheTimestamps = new Map();
    async getResolution(causeId) {
        const startTime = Date.now();
        const cacheKey = causeId;
        try {
            logger_1.toolLogger.debug('resolution_retrieval_start', {
                cause_id: causeId,
            });
            const cached = this.getCachedResults(cacheKey);
            if (cached) {
                logger_1.toolLogger.debug('resolution_retrieval_cache_hit', {
                    cause_id: causeId,
                    resolution_id: cached.id,
                });
                return cached;
            }
            const resolution = await database_service_1.databaseService.getResolution(causeId);
            this.setCachedResults(cacheKey, resolution);
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('resolution_retrieval', { cause_id: causeId }, duration, {
                resolution_id: resolution.id,
                parts_count: resolution.parts.length,
                cache_hit: false,
            });
            return resolution;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('resolution_retrieval_failed', {
                cause_id: causeId,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getResolutionWithCostBreakdown(causeId) {
        try {
            const resolution = await this.getResolution(causeId);
            const costBreakdown = this.calculateCostBreakdown(resolution);
            logger_1.toolLogger.debug('resolution_cost_breakdown_calculated', {
                cause_id: causeId,
                resolution_id: resolution.id,
                cost_breakdown: costBreakdown,
            });
            return {
                ...resolution,
                costBreakdown,
            };
        }
        catch (error) {
            logger_1.toolLogger.error('resolution_cost_breakdown_failed', {
                cause_id: causeId,
            }, error);
            throw error;
        }
    }
    calculateCostBreakdown(resolution) {
        const partsCost = resolution.parts.reduce((total, part) => {
            return total + (part.unit_cost * part.qty);
        }, 0);
        const laborCost = this.calculateLaborCost(resolution.estimated_labor_minutes);
        const totalCost = partsCost + laborCost;
        return {
            parts: {
                total: partsCost,
                breakdown: resolution.parts.map(part => ({
                    name: part.name,
                    sku: part.sku,
                    quantity: part.qty,
                    unit_cost: part.unit_cost,
                    total_cost: part.unit_cost * part.qty,
                })),
            },
            labor: {
                minutes: resolution.estimated_labor_minutes,
                cost: laborCost,
                hourly_rate: 75,
            },
            total: {
                min: resolution.estimated_cost_min,
                max: resolution.estimated_cost_max,
                calculated: totalCost,
                currency: resolution.currency,
            },
            summary: {
                parts_count: resolution.parts.length,
                labor_hours: Math.round(resolution.estimated_labor_minutes / 60 * 100) / 100,
                total_parts_cost: partsCost,
                total_labor_cost: laborCost,
                total_estimated_cost: totalCost,
            },
        };
    }
    calculateLaborCost(minutes) {
        const hourlyRate = 75;
        const hours = minutes / 60;
        return hours * hourlyRate;
    }
    async getResolutionWithPartsAvailability(causeId) {
        try {
            const resolution = await this.getResolution(causeId);
            const partsAvailability = resolution.parts.map(part => ({
                part_id: part.part_id,
                sku: part.sku,
                name: part.name,
                available: true,
                estimated_delivery: '1-3 days',
                vendor: 'Local Parts Store',
            }));
            logger_1.toolLogger.debug('resolution_parts_availability_checked', {
                cause_id: causeId,
                resolution_id: resolution.id,
                parts_availability: partsAvailability,
            });
            return {
                ...resolution,
                partsAvailability,
            };
        }
        catch (error) {
            logger_1.toolLogger.error('resolution_parts_availability_failed', {
                cause_id: causeId,
            }, error);
            throw error;
        }
    }
    async getResolutionWithDifficulty(causeId) {
        try {
            const resolution = await this.getResolution(causeId);
            const difficulty = this.calculateDifficulty(resolution);
            logger_1.toolLogger.debug('resolution_difficulty_calculated', {
                cause_id: causeId,
                resolution_id: resolution.id,
                difficulty,
            });
            return {
                ...resolution,
                difficulty,
            };
        }
        catch (error) {
            logger_1.toolLogger.error('resolution_difficulty_failed', {
                cause_id: causeId,
            }, error);
            throw error;
        }
    }
    calculateDifficulty(resolution) {
        const laborHours = resolution.estimated_labor_minutes / 60;
        const partsCount = resolution.parts.length;
        let difficultyScore = 0;
        let difficultyLevel = 'Easy';
        let difficultyDescription = '';
        if (laborHours <= 1) {
            difficultyScore += 1;
        }
        else if (laborHours <= 3) {
            difficultyScore += 2;
        }
        else if (laborHours <= 6) {
            difficultyScore += 3;
        }
        else {
            difficultyScore += 4;
        }
        if (partsCount <= 2) {
            difficultyScore += 1;
        }
        else if (partsCount <= 5) {
            difficultyScore += 2;
        }
        else if (partsCount <= 10) {
            difficultyScore += 3;
        }
        else {
            difficultyScore += 4;
        }
        if (difficultyScore <= 2) {
            difficultyLevel = 'Easy';
            difficultyDescription = 'Simple repair that can be done by most people with basic tools';
        }
        else if (difficultyScore <= 4) {
            difficultyLevel = 'Moderate';
            difficultyDescription = 'Requires some mechanical knowledge and basic tools';
        }
        else if (difficultyScore <= 6) {
            difficultyLevel = 'Difficult';
            difficultyDescription = 'Requires mechanical experience and specialized tools';
        }
        else {
            difficultyLevel = 'Expert';
            difficultyDescription = 'Requires professional mechanical skills and specialized tools';
        }
        return {
            level: difficultyLevel,
            score: difficultyScore,
            description: difficultyDescription,
            factors: {
                labor_hours: laborHours,
                parts_count: partsCount,
                labor_difficulty: this.getLaborDifficulty(laborHours),
                parts_difficulty: this.getPartsDifficulty(partsCount),
            },
        };
    }
    getLaborDifficulty(hours) {
        if (hours <= 1)
            return 'Very Easy';
        if (hours <= 3)
            return 'Easy';
        if (hours <= 6)
            return 'Moderate';
        if (hours <= 12)
            return 'Difficult';
        return 'Expert';
    }
    getPartsDifficulty(count) {
        if (count <= 2)
            return 'Very Easy';
        if (count <= 5)
            return 'Easy';
        if (count <= 10)
            return 'Moderate';
        if (count <= 20)
            return 'Difficult';
        return 'Expert';
    }
    async getResolutionSummary(causeId) {
        try {
            const resolution = await this.getResolution(causeId);
            const costBreakdown = this.calculateCostBreakdown(resolution);
            const difficulty = this.calculateDifficulty(resolution);
            return {
                resolution_id: resolution.id,
                title: resolution.title,
                summary: {
                    steps: resolution.steps.split('\n').length,
                    labor_hours: Math.round(resolution.estimated_labor_minutes / 60 * 100) / 100,
                    parts_count: resolution.parts.length,
                    total_cost: costBreakdown.total.calculated,
                    currency: resolution.currency,
                    difficulty: difficulty.level,
                },
                cost: costBreakdown,
                difficulty: difficulty,
            };
        }
        catch (error) {
            logger_1.toolLogger.error('resolution_summary_failed', {
                cause_id: causeId,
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
        logger_1.toolLogger.info('resolution_cache_cleared');
    }
    getCacheStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys()),
        };
    }
}
exports.ResolutionService = ResolutionService;
exports.resolutionService = new ResolutionService();
//# sourceMappingURL=resolution-service.js.map