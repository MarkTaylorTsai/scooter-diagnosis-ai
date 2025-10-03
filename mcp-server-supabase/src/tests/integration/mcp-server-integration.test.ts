import { jest } from '@jest/globals';
import { supabaseManager } from '../../database/supabase-client';
import { databaseService } from '../../database/database-service';
import { symptomSearchService } from '../../services/symptom-search-service';
import { causeLookupService } from '../../services/cause-lookup-service';
import { questionSelectionService } from '../../services/question-selection-service';
import { resolutionService } from '../../services/resolution-service';
import { sessionManagementService } from '../../services/session-management-service';

// Mock Supabase client
jest.mock('../../database/supabase-client', () => ({
  supabaseManager: {
    connect: jest.fn(),
    disconnect: jest.fn(),
    isHealthy: jest.fn(() => true),
    healthCheck: jest.fn(() => Promise.resolve({ healthy: true })),
    getClient: jest.fn(),
  },
}));

describe('MCP Server Integration Tests', () => {
  let mockSupabaseClient: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock Supabase client
    mockSupabaseClient = {
      rpc: jest.fn(),
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            order: jest.fn(() => ({
              limit: jest.fn(() => Promise.resolve({ data: [], error: null })),
            })),
          })),
        })),
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: null })),
          })),
        })),
        update: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      })),
    };

    (supabaseManager.getClient as jest.Mock).mockReturnValue(mockSupabaseClient);
  });

  describe('Symptom Search Integration', () => {
    it('should perform complete symptom search workflow', async () => {
      // Mock symptom search results
      const mockSymptoms = [
        {
          symptom_id: 'symptom-1',
          name: 'Engine won\'t start',
          description: 'Scooter engine fails to start when key is turned',
          category: 'engine',
          severity: 4,
          confidence: 0.9,
        },
        {
          symptom_id: 'symptom-2',
          name: 'Engine won\'t start - clicking',
          description: 'Engine makes clicking sound but won\'t start',
          category: 'engine',
          severity: 3,
          confidence: 0.8,
        },
      ];

      mockSupabaseClient.rpc.mockResolvedValue({
        data: mockSymptoms,
        error: null,
      });

      // Test symptom search
      const results = await symptomSearchService.searchSymptoms(
        'engine won\'t start',
        'en',
        5
      );

      expect(results).toEqual(mockSymptoms);
      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('search_symptoms', {
        search_query: 'engine won\'t start',
        search_language: 'en',
        result_limit: 5,
      });
    });

    it('should handle symptom search with fallback', async () => {
      // Mock initial search with no results
      mockSupabaseClient.rpc
        .mockResolvedValueOnce({ data: [], error: null })
        .mockResolvedValueOnce({
          data: [
            {
              symptom_id: 'symptom-1',
              name: 'Engine problem',
              description: 'General engine issue',
              category: 'engine',
              severity: 3,
              confidence: 0.6,
            },
          ],
          error: null,
        });

      const results = await symptomSearchService.searchSymptomsWithFallback(
        'scooter engine issue',
        'en',
        5
      );

      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Engine problem');
      expect(mockSupabaseClient.rpc).toHaveBeenCalledTimes(2);
    });
  });

  describe('Cause Lookup Integration', () => {
    it('should perform complete cause lookup workflow', async () => {
      const mockCauses = [
        {
          cause_id: 'cause-1',
          name: 'Dead battery',
          description: 'Battery has no charge',
          prior: 0.8,
        },
        {
          cause_id: 'cause-2',
          name: 'Faulty starter',
          description: 'Starter motor not working',
          prior: 0.6,
        },
      ];

      const mockSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => ({
            limit: jest.fn(() => Promise.resolve({ data: mockCauses, error: null })),
          })),
        })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        select: mockSelect,
      });

      const results = await causeLookupService.getCausesBySymptom('symptom-1', 5);

      expect(results).toHaveLength(2);
      expect(results[0].cause_id).toBe('cause-1');
      expect(results[0].prior).toBe(0.8);
    });

    it('should filter causes by confidence level', async () => {
      const mockCauses = [
        { cause_id: 'cause-1', name: 'High confidence cause', prior: 0.9 },
        { cause_id: 'cause-2', name: 'Medium confidence cause', prior: 0.5 },
        { cause_id: 'cause-3', name: 'Low confidence cause', prior: 0.1 },
      ];

      const mockSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => ({
            limit: jest.fn(() => Promise.resolve({ data: mockCauses, error: null })),
          })),
        })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        select: mockSelect,
      });

      const results = await causeLookupService.getCausesWithHighProbability('symptom-1', 0.5);

      expect(results).toHaveLength(2);
      expect(results.every(cause => cause.prior >= 0.5)).toBe(true);
    });
  });

  describe('Question Selection Integration', () => {
    it('should perform complete question selection workflow', async () => {
      const mockQuestion = {
        id: 'question-1',
        text: 'When you turn the key, what happens?',
        type: 'multiple_choice',
        answers: [
          {
            key: 'nothing',
            text: 'Nothing at all',
            evidence_score: 0.9,
          },
          {
            key: 'clicking',
            text: 'Clicking sound',
            evidence_score: 0.8,
          },
        ],
      };

      // Mock question retrieval
      const mockSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => ({
            limit: jest.fn(() => Promise.resolve({ data: [mockQuestion], error: null })),
          })),
        })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        select: mockSelect,
      });

      const result = await questionSelectionService.getNextQuestion(
        'symptom-1',
        ['cause-1', 'cause-2'],
        { previousAnswers: [] }
      );

      expect(result.id).toBe('question-1');
      expect(result.text).toBe('When you turn the key, what happens?');
      expect(result.answers).toHaveLength(2);
    });

    it('should calculate discriminatory power for answers', async () => {
      const mockQuestion = {
        id: 'question-1',
        text: 'Test question',
        type: 'multiple_choice',
        answers: [
          {
            key: 'answer-1',
            text: 'Answer 1',
            evidence_score: 0.8,
            points_to_cause_id: 'cause-1',
          },
          {
            key: 'answer-2',
            text: 'Answer 2',
            evidence_score: 0.6,
            points_to_cause_id: null,
          },
        ],
      };

      const mockSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => ({
            limit: jest.fn(() => Promise.resolve({ data: [mockQuestion], error: null })),
          })),
        })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        select: mockSelect,
      });

      const result = await questionSelectionService.getQuestionWithDiscriminatoryPower(
        'symptom-1',
        ['cause-1', 'cause-2'],
        {}
      );

      expect(result.answers[0].discriminatory_power).toBeGreaterThan(result.answers[1].discriminatory_power);
    });
  });

  describe('Resolution Service Integration', () => {
    it('should perform complete resolution retrieval workflow', async () => {
      const mockResolution = {
        id: 'resolution-1',
        title: 'Replace Dead Battery',
        steps: '1. Disconnect old battery\n2. Install new battery\n3. Test starting system',
        estimated_labor_minutes: 30,
        estimated_cost_min: 50,
        estimated_cost_max: 150,
        currency: 'USD',
        parts: [
          {
            part_id: 'part-1',
            sku: 'BAT-12V-7AH',
            name: '12V 7Ah Battery',
            unit_cost: 75,
            qty: 1,
          },
        ],
      };

      const mockSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: mockResolution, error: null })),
        })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        select: mockSelect,
      });

      const result = await resolutionService.getResolution('cause-1');

      expect(result.id).toBe('resolution-1');
      expect(result.title).toBe('Replace Dead Battery');
      expect(result.parts).toHaveLength(1);
    });

    it('should calculate cost breakdown correctly', async () => {
      const mockResolution = {
        id: 'resolution-1',
        title: 'Test Resolution',
        steps: 'Test steps',
        estimated_labor_minutes: 60,
        estimated_cost_min: 100,
        estimated_cost_max: 200,
        currency: 'USD',
        parts: [
          {
            part_id: 'part-1',
            sku: 'PART-001',
            name: 'Test Part',
            unit_cost: 50,
            qty: 2,
          },
        ],
      };

      const mockSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: mockResolution, error: null })),
        })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        select: mockSelect,
      });

      const result = await resolutionService.getResolutionWithCostBreakdown('cause-1');

      expect(result.costBreakdown).toBeDefined();
      expect(result.costBreakdown.parts.total).toBe(100); // 50 * 2
      expect(result.costBreakdown.labor.cost).toBe(75); // 1 hour * $75/hour
      expect(result.costBreakdown.total.calculated).toBe(175); // 100 + 75
    });
  });

  describe('Session Management Integration', () => {
    it('should perform complete session lifecycle', async () => {
      const mockSession = {
        id: 'session-1',
        user_id: 'user-1',
        channel: 'LINE',
        initial_user_text: 'My scooter won\'t start',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Mock user lookup (user exists)
      const mockUserSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: { id: 'user-1' }, error: null })),
        })),
      }));

      // Mock session creation
      const mockSessionInsert = jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: mockSession, error: null })),
        })),
      }));

      mockSupabaseClient.from
        .mockReturnValueOnce({ select: mockUserSelect })
        .mockReturnValueOnce({ insert: mockSessionInsert });

      const result = await sessionManagementService.createSession(
        'user-1',
        'LINE',
        'My scooter won\'t start'
      );

      expect(result.id).toBe('session-1');
      expect(result.user_id).toBe('user-1');
      expect(result.channel).toBe('LINE');
    });

    it('should handle session timeout and cleanup', async () => {
      // Mock session closure
      const mockUpdate = jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: null })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        update: mockUpdate,
      });

      await sessionManagementService.closeSession('session-1', {
        status: 'completed',
        final_diagnosis: 'Dead battery',
      });

      expect(mockUpdate).toHaveBeenCalled();
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle database connection failures gracefully', async () => {
      mockSupabaseClient.rpc.mockRejectedValue(new Error('Database connection failed'));

      await expect(
        symptomSearchService.searchSymptoms('test query')
      ).rejects.toThrow('Database connection failed');
    });

    it('should handle invalid symptom ID gracefully', async () => {
      const mockSelect = jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => ({
            limit: jest.fn(() => Promise.resolve({ data: [], error: null })),
          })),
        })),
      }));

      mockSupabaseClient.from.mockReturnValue({
        select: mockSelect,
      });

      const results = await causeLookupService.getCausesBySymptom('invalid-symptom-id', 5);

      expect(results).toHaveLength(0);
    });
  });

  describe('Performance Integration', () => {
    it('should handle multiple concurrent requests', async () => {
      const concurrentRequests = 10;
      const promises = [];

      // Mock successful responses
      mockSupabaseClient.rpc.mockResolvedValue({
        data: [{ symptom_id: 'symptom-1', name: 'Test symptom', confidence: 0.8 }],
        error: null,
      });

      for (let i = 0; i < concurrentRequests; i++) {
        promises.push(
          symptomSearchService.searchSymptoms(`test query ${i}`, 'en', 5)
        );
      }

      const startTime = Date.now();
      const results = await Promise.all(promises);
      const duration = Date.now() - startTime;

      expect(results).toHaveLength(concurrentRequests);
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });
});

