import { jest } from '@jest/globals';
import { SymptomSearchService } from '../../services/symptom-search-service';
import { databaseService } from '../../database/database-service';

// Mock the database service
jest.mock('../../database/database-service', () => ({
  databaseService: {
    searchSymptoms: jest.fn(),
  },
}));

describe('SymptomSearchService', () => {
  let symptomSearchService: SymptomSearchService;

  beforeEach(() => {
    jest.clearAllMocks();
    symptomSearchService = new SymptomSearchService();
  });

  describe('searchSymptoms', () => {
    it('should search symptoms with caching', async () => {
      const mockResults = [
        {
          symptom_id: 'test-id',
          name: 'Engine won\'t start',
          description: 'Test description',
          category: 'engine',
          severity: 4,
          confidence: 0.8,
        },
      ];

      (databaseService.searchSymptoms as jest.Mock).mockResolvedValue(mockResults);

      // First call
      const result1 = await symptomSearchService.searchSymptoms('engine won\'t start', 'en', 10);
      expect(result1).toEqual(mockResults);

      // Second call should use cache
      const result2 = await symptomSearchService.searchSymptoms('engine won\'t start', 'en', 10);
      expect(result2).toEqual(mockResults);

      // Should only call database once due to caching
      expect(databaseService.searchSymptoms).toHaveBeenCalledTimes(1);
    });

    it('should handle search errors', async () => {
      (databaseService.searchSymptoms as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(
        symptomSearchService.searchSymptoms('test query')
      ).rejects.toThrow('Database error');
    });
  });

  describe('searchSymptomsWithFallback', () => {
    it('should try fallback when no results', async () => {
      (databaseService.searchSymptoms as jest.Mock)
        .mockResolvedValueOnce([]) // First call returns no results
        .mockResolvedValueOnce([{ // Fallback call returns results
          symptom_id: 'test-id',
          name: 'Engine problem',
          description: 'Test description',
          category: 'engine',
          severity: 4,
          confidence: 0.6,
        }]);

      const result = await symptomSearchService.searchSymptomsWithFallback('engine', 'en', 10);

      expect(result).toHaveLength(1);
      expect(databaseService.searchSymptoms).toHaveBeenCalledTimes(2);
    });
  });

  describe('cache management', () => {
    it('should clear cache', () => {
      symptomSearchService.clearCache();
      const stats = symptomSearchService.getCacheStats();
      expect(stats.size).toBe(0);
    });

    it('should return cache statistics', () => {
      const stats = symptomSearchService.getCacheStats();
      expect(stats).toHaveProperty('size');
      expect(stats).toHaveProperty('keys');
    });
  });
});
