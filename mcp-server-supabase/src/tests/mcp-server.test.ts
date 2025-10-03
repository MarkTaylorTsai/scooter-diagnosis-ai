import { jest } from '@jest/globals';
import { ScooterDiagnosisMCPServer } from '../mcp-server';
import { supabaseManager } from '../database/supabase-client';

// Mock the supabase manager
jest.mock('../database/supabase-client', () => ({
  supabaseManager: {
    connect: jest.fn(),
    disconnect: jest.fn(),
    isHealthy: jest.fn(() => true),
    healthCheck: jest.fn(() => Promise.resolve({ healthy: true })),
  },
}));

// Mock the services
jest.mock('../services/symptom-search-service', () => ({
  symptomSearchService: {
    searchSymptomsWithFallback: jest.fn(),
  },
}));

jest.mock('../services/cause-lookup-service', () => ({
  causeLookupService: {
    getCausesWithConfidence: jest.fn(),
  },
}));

jest.mock('../services/question-selection-service', () => ({
  questionSelectionService: {
    getNextQuestion: jest.fn(),
    getAnswers: jest.fn(),
  },
}));

jest.mock('../services/resolution-service', () => ({
  resolutionService: {
    getResolutionWithCostBreakdown: jest.fn(),
  },
}));

jest.mock('../services/session-management-service', () => ({
  sessionManagementService: {
    createSession: jest.fn(),
    logSessionEvent: jest.fn(),
    closeSession: jest.fn(),
    cleanupExpiredSessions: jest.fn(),
    clearAllSessions: jest.fn(),
  },
}));

describe('ScooterDiagnosisMCPServer', () => {
  let server: ScooterDiagnosisMCPServer;

  beforeEach(() => {
    jest.clearAllMocks();
    server = new ScooterDiagnosisMCPServer();
  });

  describe('initialization', () => {
    it('should initialize successfully', async () => {
      (supabaseManager.connect as jest.Mock).mockResolvedValue(undefined);

      await server.initialize();

      expect(supabaseManager.connect).toHaveBeenCalled();
    });

    it('should handle initialization errors', async () => {
      (supabaseManager.connect as jest.Mock).mockRejectedValue(new Error('Connection failed'));

      await expect(server.initialize()).rejects.toThrow('Connection failed');
    });
  });

  describe('tool handlers', () => {
    beforeEach(async () => {
      (supabaseManager.connect as jest.Mock).mockResolvedValue(undefined);
      await server.initialize();
    });

    describe('symptom_search', () => {
      it('should handle symptom search', async () => {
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

        const { symptomSearchService } = await import('../services/symptom-search-service');
        (symptomSearchService.searchSymptomsWithFallback as jest.Mock).mockResolvedValue(mockResults);

        const result = await server['handleSymptomSearch']({
          query: 'engine won\'t start',
          language: 'en',
          limit: 10,
        });

        expect(result.content).toHaveLength(1);
        expect(result.content[0].type).toBe('text');
        expect(JSON.parse(result.content[0].text)).toHaveProperty('results');
      });
    });

    describe('cause_lookup', () => {
      it('should handle cause lookup', async () => {
        const mockCauses = [
          {
            cause_id: 'cause-1',
            name: 'Dead battery',
            description: 'Battery has no charge',
            prior: 0.8,
          },
        ];

        const { causeLookupService } = await import('../services/cause-lookup-service');
        (causeLookupService.getCausesWithConfidence as jest.Mock).mockResolvedValue(mockCauses);

        const result = await server['handleCauseLookup']({
          symptom_id: 'symptom-1',
          limit: 10,
        });

        expect(result.content).toHaveLength(1);
        expect(result.content[0].type).toBe('text');
        expect(JSON.parse(result.content[0].text)).toHaveProperty('causes');
      });
    });

    describe('create_session', () => {
      it('should handle session creation', async () => {
        const mockSession = {
          id: 'session-123',
          user_id: 'user-123',
          channel: 'LINE',
          initial_user_text: 'My scooter won\'t start',
          created_at: new Date(),
          updated_at: new Date(),
        };

        const { sessionManagementService } = await import('../services/session-management-service');
        (sessionManagementService.createSession as jest.Mock).mockResolvedValue(mockSession);

        const result = await server['handleCreateSession']({
          user_id: 'user-123',
          channel: 'LINE',
          initial_text: 'My scooter won\'t start',
        });

        expect(result.content).toHaveLength(1);
        expect(result.content[0].type).toBe('text');
        expect(JSON.parse(result.content[0].text)).toHaveProperty('session_id');
      });
    });
  });

  describe('error handling', () => {
    it('should handle tool execution errors', async () => {
      const { symptomSearchService } = await import('../services/symptom-search-service');
      (symptomSearchService.searchSymptomsWithFallback as jest.Mock).mockRejectedValue(
        new Error('Service error')
      );

      const result = await server['handleSymptomSearch']({
        query: 'test query',
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error executing tool');
    });
  });
});
