import { databaseService } from '../database/database-service';
import { Cause } from '../types';
import { toolLogger } from '../utils/logger';

export class CauseLookupService {
  private cache: Map<string, Cause[]> = new Map();
  private cacheTimeout: number = 10 * 60 * 1000; // 10 minutes
  private cacheTimestamps: Map<string, number> = new Map();

  async getCausesBySymptom(symptomId: string, limit: number = 10): Promise<Cause[]> {
    const startTime = Date.now();
    const cacheKey = `${symptomId}:${limit}`;

    try {
      toolLogger.debug('cause_lookup_start', {
        symptom_id: symptomId,
        limit,
      });

      // Check cache first
      const cached = this.getCachedResults(cacheKey);
      if (cached) {
        toolLogger.debug('cause_lookup_cache_hit', {
          symptom_id: symptomId,
          limit,
          results_count: cached.length,
        });
        return cached;
      }

      // Perform lookup
      const results = await databaseService.getCausesBySymptom(symptomId, limit);

      // Cache results
      this.setCachedResults(cacheKey, results);

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('cause_lookup', { symptom_id: symptomId, limit }, duration, {
        results_count: results.length,
        cache_hit: false,
      });

      return results;
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('cause_lookup_failed', {
        symptom_id: symptomId,
        limit,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async getCausesWithConfidence(symptomId: string, limit: number = 10): Promise<Cause[]> {
    try {
      const causes = await this.getCausesBySymptom(symptomId, limit);
      
      // Sort by confidence (prior probability)
      return causes.sort((a, b) => b.prior - a.prior);
    } catch (error) {
      toolLogger.error('cause_lookup_confidence_failed', {
        symptom_id: symptomId,
        limit,
      }, error as Error);
      throw error;
    }
  }

  async getTopCauses(symptomId: string, limit: number = 5): Promise<Cause[]> {
    try {
      const causes = await this.getCausesWithConfidence(symptomId, limit);
      
      // Filter causes with significant prior probability (> 0.1)
      return causes.filter(cause => cause.prior > 0.1);
    } catch (error) {
      toolLogger.error('cause_lookup_top_failed', {
        symptom_id: symptomId,
        limit,
      }, error as Error);
      throw error;
    }
  }

  async getCausesByCategory(symptomId: string, category: string, limit: number = 10): Promise<Cause[]> {
    try {
      const causes = await this.getCausesBySymptom(symptomId, limit);
      
      // Filter by category
      return causes.filter(cause => 
        cause.name.toLowerCase().includes(category.toLowerCase()) ||
        cause.description.toLowerCase().includes(category.toLowerCase())
      );
    } catch (error) {
      toolLogger.error('cause_lookup_category_failed', {
        symptom_id: symptomId,
        category,
        limit,
      }, error as Error);
      throw error;
    }
  }

  async getCausesWithHighProbability(symptomId: string, threshold: number = 0.5): Promise<Cause[]> {
    try {
      const causes = await this.getCausesBySymptom(symptomId, 20); // Get more to filter
      
      // Filter causes above threshold
      return causes.filter(cause => cause.prior >= threshold);
    } catch (error) {
      toolLogger.error('cause_lookup_high_probability_failed', {
        symptom_id: symptomId,
        threshold,
      }, error as Error);
      throw error;
    }
  }

  private getCachedResults(cacheKey: string): Cause[] | null {
    const timestamp = this.cacheTimestamps.get(cacheKey);
    if (!timestamp || Date.now() - timestamp > this.cacheTimeout) {
      this.cache.delete(cacheKey);
      this.cacheTimestamps.delete(cacheKey);
      return null;
    }

    return this.cache.get(cacheKey) || null;
  }

  private setCachedResults(cacheKey: string, results: Cause[]): void {
    this.cache.set(cacheKey, results);
    this.cacheTimestamps.set(cacheKey, Date.now());
  }

  clearCache(): void {
    this.cache.clear();
    this.cacheTimestamps.clear();
    toolLogger.info('cause_lookup_cache_cleared');
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
export const causeLookupService = new CauseLookupService();
