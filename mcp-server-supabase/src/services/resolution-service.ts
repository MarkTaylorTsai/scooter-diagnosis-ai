import { databaseService } from '../database/database-service';
import { Resolution } from '../types';
import { toolLogger } from '../utils/logger';

export class ResolutionService {
  private cache: Map<string, Resolution> = new Map();
  private cacheTimeout: number = 15 * 60 * 1000; // 15 minutes
  private cacheTimestamps: Map<string, number> = new Map();

  async getResolution(causeId: string): Promise<Resolution> {
    const startTime = Date.now();
    const cacheKey = causeId;

    try {
      toolLogger.debug('resolution_retrieval_start', {
        cause_id: causeId,
      });

      // Check cache first
      const cached = this.getCachedResults(cacheKey);
      if (cached) {
        toolLogger.debug('resolution_retrieval_cache_hit', {
          cause_id: causeId,
          resolution_id: cached.id,
        });
        return cached;
      }

      // Get resolution
      const resolution = await databaseService.getResolution(causeId);

      // Cache results
      this.setCachedResults(cacheKey, resolution);

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('resolution_retrieval', { cause_id: causeId }, duration, {
        resolution_id: resolution.id,
        parts_count: resolution.parts.length,
        cache_hit: false,
      });

      return resolution;
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('resolution_retrieval_failed', {
        cause_id: causeId,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async getResolutionWithCostBreakdown(causeId: string): Promise<Resolution & { costBreakdown: any }> {
    try {
      const resolution = await this.getResolution(causeId);
      
      // Calculate detailed cost breakdown
      const costBreakdown = this.calculateCostBreakdown(resolution);

      toolLogger.debug('resolution_cost_breakdown_calculated', {
        cause_id: causeId,
        resolution_id: resolution.id,
        cost_breakdown: costBreakdown,
      });

      return {
        ...resolution,
        costBreakdown,
      };
    } catch (error) {
      toolLogger.error('resolution_cost_breakdown_failed', {
        cause_id: causeId,
      }, error as Error);
      throw error;
    }
  }

  private calculateCostBreakdown(resolution: Resolution): any {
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
        hourly_rate: 75, // Default hourly rate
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

  private calculateLaborCost(minutes: number): number {
    const hourlyRate = 75; // Default hourly rate
    const hours = minutes / 60;
    return hours * hourlyRate;
  }

  async getResolutionWithPartsAvailability(causeId: string): Promise<Resolution & { partsAvailability: any }> {
    try {
      const resolution = await this.getResolution(causeId);
      
      // Check parts availability (simplified - in real implementation, this would check inventory)
      const partsAvailability = resolution.parts.map(part => ({
        part_id: part.part_id,
        sku: part.sku,
        name: part.name,
        available: true, // Simplified - would check actual inventory
        estimated_delivery: '1-3 days', // Simplified
        vendor: 'Local Parts Store', // Simplified
      }));

      toolLogger.debug('resolution_parts_availability_checked', {
        cause_id: causeId,
        resolution_id: resolution.id,
        parts_availability: partsAvailability,
      });

      return {
        ...resolution,
        partsAvailability,
      };
    } catch (error) {
      toolLogger.error('resolution_parts_availability_failed', {
        cause_id: causeId,
      }, error as Error);
      throw error;
    }
  }

  async getResolutionWithDifficulty(causeId: string): Promise<Resolution & { difficulty: any }> {
    try {
      const resolution = await this.getResolution(causeId);
      
      // Calculate difficulty based on labor minutes and parts count
      const difficulty = this.calculateDifficulty(resolution);

      toolLogger.debug('resolution_difficulty_calculated', {
        cause_id: causeId,
        resolution_id: resolution.id,
        difficulty,
      });

      return {
        ...resolution,
        difficulty,
      };
    } catch (error) {
      toolLogger.error('resolution_difficulty_failed', {
        cause_id: causeId,
      }, error as Error);
      throw error;
    }
  }

  private calculateDifficulty(resolution: Resolution): any {
    const laborHours = resolution.estimated_labor_minutes / 60;
    const partsCount = resolution.parts.length;
    
    let difficultyScore = 0;
    let difficultyLevel = 'Easy';
    let difficultyDescription = '';

    // Calculate difficulty based on labor hours
    if (laborHours <= 1) {
      difficultyScore += 1;
    } else if (laborHours <= 3) {
      difficultyScore += 2;
    } else if (laborHours <= 6) {
      difficultyScore += 3;
    } else {
      difficultyScore += 4;
    }

    // Calculate difficulty based on parts count
    if (partsCount <= 2) {
      difficultyScore += 1;
    } else if (partsCount <= 5) {
      difficultyScore += 2;
    } else if (partsCount <= 10) {
      difficultyScore += 3;
    } else {
      difficultyScore += 4;
    }

    // Determine difficulty level
    if (difficultyScore <= 2) {
      difficultyLevel = 'Easy';
      difficultyDescription = 'Simple repair that can be done by most people with basic tools';
    } else if (difficultyScore <= 4) {
      difficultyLevel = 'Moderate';
      difficultyDescription = 'Requires some mechanical knowledge and basic tools';
    } else if (difficultyScore <= 6) {
      difficultyLevel = 'Difficult';
      difficultyDescription = 'Requires mechanical experience and specialized tools';
    } else {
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

  private getLaborDifficulty(hours: number): string {
    if (hours <= 1) return 'Very Easy';
    if (hours <= 3) return 'Easy';
    if (hours <= 6) return 'Moderate';
    if (hours <= 12) return 'Difficult';
    return 'Expert';
  }

  private getPartsDifficulty(count: number): string {
    if (count <= 2) return 'Very Easy';
    if (count <= 5) return 'Easy';
    if (count <= 10) return 'Moderate';
    if (count <= 20) return 'Difficult';
    return 'Expert';
  }

  async getResolutionSummary(causeId: string): Promise<any> {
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
    } catch (error) {
      toolLogger.error('resolution_summary_failed', {
        cause_id: causeId,
      }, error as Error);
      throw error;
    }
  }

  private getCachedResults(cacheKey: string): Resolution | null {
    const timestamp = this.cacheTimestamps.get(cacheKey);
    if (!timestamp || Date.now() - timestamp > this.cacheTimeout) {
      this.cache.delete(cacheKey);
      this.cacheTimestamps.delete(cacheKey);
      return null;
    }

    return this.cache.get(cacheKey) || null;
  }

  private setCachedResults(cacheKey: string, results: Resolution): void {
    this.cache.set(cacheKey, results);
    this.cacheTimestamps.set(cacheKey, Date.now());
  }

  clearCache(): void {
    this.cache.clear();
    this.cacheTimestamps.clear();
    toolLogger.info('resolution_cache_cleared');
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
export const resolutionService = new ResolutionService();
