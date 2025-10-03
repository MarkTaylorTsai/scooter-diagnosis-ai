import { jest } from '@jest/globals';
import { DatabaseService } from '../database/database-service';
import { supabaseManager } from '../database/supabase-client';

// Mock the supabase manager
jest.mock('../database/supabase-client', () => ({
  supabaseManager: {
    getClient: jest.fn(),
    connect: jest.fn(),
    disconnect: jest.fn(),
    isHealthy: jest.fn(() => true),
    healthCheck: jest.fn(() => Promise.resolve({ healthy: true })),
  },
}));

// Mock Supabase client
const mockSupabaseClient = {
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

describe('DatabaseService', () => {
  let databaseService: DatabaseService;

  beforeEach(() => {
    jest.clearAllMocks();
    (supabaseManager.getClient as jest.Mock).mockReturnValue(mockSupabaseClient);
    databaseService = new DatabaseService();
  });

  describe('searchSymptoms', () => {
    it('should search symptoms successfully', async () => {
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

      mockSupabaseClient.rpc.mockResolvedValue({
        data: mockResults,
        error: null,
      });

      const result = await databaseService.searchSymptoms('engine won\'t start', 'en', 10);

      expect(result).toEqual(mockResults);
      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('search_symptoms', {
        search_query: 'engine won\'t start',
        search_language: 'en',
        result_limit: 10,
      });
    });

    it('should handle search errors', async () => {
      mockSupabaseClient.rpc.mockResolvedValue({
        data: null,
        error: { message: 'Database error' },
      });

      await expect(
        databaseService.searchSymptoms('test query')
      ).rejects.toThrow('Symptom search failed: Database error');
    });
  });

  describe('getCausesBySymptom', () => {
    it('should get causes successfully', async () => {
      const mockCauses = [
        {
          cause_id: 'cause-1',
          name: 'Dead battery',
          description: 'Battery has no charge',
          prior: 0.8,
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

      const result = await databaseService.getCausesBySymptom('symptom-id', 10);

      expect(result).toHaveLength(1);
      expect(result[0].cause_id).toBe('cause-1');
    });
  });

  describe('createSession', () => {
    it('should create session successfully', async () => {
      const mockSession = {
        id: 'session-123',
        user_id: 'user-123',
        channel: 'LINE',
        initial_user_text: 'My scooter won\'t start',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Mock user lookup (user exists)
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: { id: 'user-123' }, error: null })),
          })),
        })),
      });

      // Mock session creation
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: mockSession, error: null })),
          })),
        })),
      });

      const result = await databaseService.createSession('user-123', 'LINE', 'My scooter won\'t start');

      expect(result.id).toBe('session-123');
      expect(result.user_id).toBe('user-123');
    });
  });
});
