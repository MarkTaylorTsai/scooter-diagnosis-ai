import { databaseService } from '../database/database-service';
import { SymptomCandidate } from '../types';
import { toolLogger } from '../utils/logger';

export class SymptomSearchService {
  private cache: Map<string, SymptomCandidate[]> = new Map();
  private cacheTimeout: number = 5 * 60 * 1000; // 5 minutes
  private cacheTimestamps: Map<string, number> = new Map();

  async searchSymptoms(query: string, lang: string = 'en', limit: number = 10): Promise<SymptomCandidate[]> {
    const startTime = Date.now();
    const cacheKey = `${query}:${lang}:${limit}`;

    try {
      toolLogger.debug('symptom_search_start', {
        query,
        lang,
        limit,
      });

      // Check cache first
      const cached = this.getCachedResults(cacheKey);
      if (cached) {
        toolLogger.debug('symptom_search_cache_hit', {
          query,
          lang,
          limit,
          results_count: cached.length,
        });
        return cached;
      }

      // Perform search
      const results = await databaseService.searchSymptoms(query, lang, limit);

      // Cache results
      this.setCachedResults(cacheKey, results);

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('symptom_search', { query, lang, limit }, duration, {
        results_count: results.length,
        cache_hit: false,
      });

      return results;
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('symptom_search_failed', {
        query,
        lang,
        limit,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async searchSymptomsWithFallback(query: string, lang: string = 'en', limit: number = 10): Promise<SymptomCandidate[]> {
    try {
      // Try full-text search first
      const results = await this.searchSymptoms(query, lang, limit);
      
      if (results.length > 0) {
        return results;
      }

      // If no results, try with simplified query
      const simplifiedQuery = this.simplifyQuery(query);
      if (simplifiedQuery !== query) {
        toolLogger.debug('symptom_search_fallback', {
          original_query: query,
          simplified_query: simplifiedQuery,
        });

        const fallbackResults = await this.searchSymptoms(simplifiedQuery, lang, limit);
        if (fallbackResults.length > 0) {
          return fallbackResults;
        }
      }

      // If still no results, try with common variations
      const variations = this.generateQueryVariations(query);
      for (const variation of variations) {
        const variationResults = await this.searchSymptoms(variation, lang, limit);
        if (variationResults.length > 0) {
          toolLogger.debug('symptom_search_variation_success', {
            original_query: query,
            variation,
            results_count: variationResults.length,
          });
          return variationResults;
        }
      }

      return [];
    } catch (error) {
      toolLogger.error('symptom_search_fallback_failed', {
        query,
        lang,
        limit,
      }, error as Error);
      throw error;
    }
  }

  private simplifyQuery(query: string): string {
    // Remove common stop words and simplify
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const words = query.toLowerCase().split(/\s+/);
    const filteredWords = words.filter(word => 
      word.length > 2 && !stopWords.includes(word)
    );
    
    return filteredWords.join(' ');
  }

  private generateQueryVariations(query: string): string[] {
    const variations: string[] = [];
    const words = query.toLowerCase().split(/\s+/);

    // Remove one word at a time
    for (let i = 0; i < words.length; i++) {
      const variation = words.filter((_, index) => index !== i).join(' ');
      if (variation.length > 0) {
        variations.push(variation);
      }
    }

    // Try with common synonyms
    const synonyms: { [key: string]: string[] } = {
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

    return variations.slice(0, 5); // Limit to 5 variations
  }

  private getCachedResults(cacheKey: string): SymptomCandidate[] | null {
    const timestamp = this.cacheTimestamps.get(cacheKey);
    if (!timestamp || Date.now() - timestamp > this.cacheTimeout) {
      this.cache.delete(cacheKey);
      this.cacheTimestamps.delete(cacheKey);
      return null;
    }

    return this.cache.get(cacheKey) || null;
  }

  private setCachedResults(cacheKey: string, results: SymptomCandidate[]): void {
    this.cache.set(cacheKey, results);
    this.cacheTimestamps.set(cacheKey, Date.now());
  }

  clearCache(): void {
    this.cache.clear();
    this.cacheTimestamps.clear();
    toolLogger.info('symptom_search_cache_cleared');
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
export const symptomSearchService = new SymptomSearchService();
