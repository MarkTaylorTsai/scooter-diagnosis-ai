import { jest } from '@jest/globals';
import { webhookHandler } from '../../webhook/webhook-handler';
import { mcpClient } from '../../services/mcp-client';
import { conversationManager } from '../../services/conversation-manager';
import { llmOrchestrator } from '../../services/llm-orchestrator';

// Mock external dependencies
jest.mock('../../services/mcp-client');
jest.mock('../../services/conversation-manager');
jest.mock('../../services/llm-orchestrator');

describe('End-to-End Integration Tests', () => {
  let mockRequest: any;
  let mockResponse: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock request
    mockRequest = {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-line-signature': 'mock-signature',
      },
      body: {
        events: [],
      },
    };

    // Mock response
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
    };
  });

  describe('Complete Diagnostic Flow', () => {
    it('should handle complete scooter diagnosis from symptom to resolution', async () => {
      // Mock LINE webhook event
      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: 'U1234567890abcdef' },
            message: {
              type: 'text',
              text: 'My scooter won\'t start',
            },
            replyToken: 'reply-token-123',
          },
        ],
      };

      // Mock MCP client responses
      (mcpClient.searchSymptoms as jest.Mock).mockResolvedValue([
        {
          symptom_id: 'symptom-1',
          name: 'Engine won\'t start',
          description: 'Scooter engine fails to start',
          category: 'engine',
          severity: 4,
          confidence: 0.9,
        },
      ]);

      (mcpClient.getCauses as jest.Mock).mockResolvedValue([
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
      ]);

      (mcpClient.getNextQuestion as jest.Mock).mockResolvedValue({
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
          {
            key: 'tries_to_start',
            text: 'Engine tries to start but fails',
            evidence_score: 0.7,
          },
        ],
      });

      // Mock conversation manager
      (conversationManager.getOrCreateConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-1',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'active',
        context: {
          answers: [],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Mock LLM orchestrator
      (llmOrchestrator.processMessage as jest.Mock).mockResolvedValue({
        type: 'diagnostic',
        content: 'I found a potential match for your problem: "Engine won\'t start". Let me ask you a few questions to narrow down the cause.\n\nWhen you turn the key, what happens?',
        actions: [
          {
            type: 'quick_reply',
            data: {
              type: 'question_answer',
              text: 'Nothing at all',
              data: { question_id: 'question-1', answer_key: 'nothing' },
            },
          },
          {
            type: 'quick_reply',
            data: {
              type: 'question_answer',
              text: 'Clicking sound',
              data: { question_id: 'question-1', answer_key: 'clicking' },
            },
          },
        ],
        metadata: {
          symptom_id: 'symptom-1',
          question_id: 'question-1',
        },
      });

      // Execute webhook handler
      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify response
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Events processed',
        processed: 1,
        failed: 0,
      });

      // Verify MCP client calls
      expect(mcpClient.searchSymptoms).toHaveBeenCalledWith({
        query: 'My scooter won\'t start',
        language: 'en',
        limit: 5,
      });

      // Verify conversation management
      expect(conversationManager.getOrCreateConversation).toHaveBeenCalledWith(
        'U1234567890abcdef',
        {
          channel: 'LINE',
          initialMessage: 'My scooter won\'t start',
        }
      );

      // Verify LLM orchestration
      expect(llmOrchestrator.processMessage).toHaveBeenCalledWith({
        userId: 'U1234567890abcdef',
        messageText: 'My scooter won\'t start',
        conversationId: 'conversation-1',
        context: { answers: [] },
      });
    });

    it('should handle question answer and provide resolution', async () => {
      // Mock postback event for question answer
      mockRequest.body = {
        events: [
          {
            type: 'postback',
            source: { userId: 'U1234567890abcdef' },
            postback: {
              data: JSON.stringify({
                type: 'question_answer',
                question_id: 'question-1',
                answer_key: 'clicking',
              }),
            },
            replyToken: 'reply-token-456',
          },
        ],
      };

      // Mock conversation context
      (conversationManager.getConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-1',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'active',
        context: {
          currentQuestion: {
            id: 'question-1',
            text: 'When you turn the key, what happens?',
          },
          symptom_id: 'symptom-1',
          causes: ['cause-1', 'cause-2'],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Mock MCP client for answer processing
      (mcpClient.getAnswers as jest.Mock).mockResolvedValue([
        {
          key: 'clicking',
          text: 'Clicking sound',
          points_to_cause_id: 'cause-1',
          evidence_score: 0.9,
        },
      ]);

      (mcpClient.getResolution as jest.Mock).mockResolvedValue({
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
      });

      // Mock LLM orchestrator for resolution
      (llmOrchestrator.processPostback as jest.Mock).mockResolvedValue({
        type: 'resolution',
        content: 'Based on our diagnosis, here\'s what\'s likely wrong and how to fix it:\n\n**Replace Dead Battery**\n\n1. Disconnect old battery\n2. Install new battery\n3. Test starting system\n\n**Estimated Cost:** $50-150\n**Labor Time:** 0.5 hours',
        actions: [
          {
            type: 'button',
            data: {
              type: 'start_new_diagnosis',
              text: 'Start new diagnosis',
            },
          },
        ],
        metadata: {
          resolution_id: 'resolution-1',
        },
      });

      // Execute webhook handler
      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify response
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Events processed',
        processed: 1,
        failed: 0,
      });

      // Verify MCP client calls
      expect(mcpClient.getAnswers).toHaveBeenCalledWith({
        question_id: 'question-1',
      });

      // Verify LLM orchestration
      expect(llmOrchestrator.processPostback).toHaveBeenCalledWith({
        userId: 'U1234567890abcdef',
        postbackData: {
          type: 'question_answer',
          question_id: 'question-1',
          answer_key: 'clicking',
        },
        conversationId: 'conversation-1',
        context: {
          currentQuestion: {
            id: 'question-1',
            text: 'When you turn the key, what happens?',
          },
          symptom_id: 'symptom-1',
          causes: ['cause-1', 'cause-2'],
        },
      });
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle MCP server unavailability gracefully', async () => {
      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: 'U1234567890abcdef' },
            message: {
              type: 'text',
              text: 'My scooter won\'t start',
            },
            replyToken: 'reply-token-123',
          },
        ],
      };

      // Mock MCP client failure
      (mcpClient.searchSymptoms as jest.Mock).mockRejectedValue(
        new Error('MCP server unavailable')
      );

      // Mock conversation manager
      (conversationManager.getOrCreateConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-1',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'active',
        context: { answers: [] },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Mock LLM orchestrator error handling
      (llmOrchestrator.processMessage as jest.Mock).mockResolvedValue({
        type: 'error',
        content: 'I apologize, but I\'m having trouble accessing the diagnostic database right now. Please try again in a few moments.',
        metadata: { error: 'MCP server unavailable' },
      });

      // Execute webhook handler
      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify error response
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Events processed',
        processed: 1,
        failed: 0,
      });
    });

    it('should handle invalid LINE signature', async () => {
      mockRequest.headers['x-line-signature'] = 'invalid-signature';

      // Execute webhook handler
      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify error response
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Invalid signature',
      });
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle multiple concurrent requests', async () => {
      const concurrentRequests = 10;
      const promises = [];

      for (let i = 0; i < concurrentRequests; i++) {
        const request = {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-line-signature': 'mock-signature',
          },
          body: {
            events: [
              {
                type: 'message',
                source: { userId: `U${i}` },
                message: {
                  type: 'text',
                  text: `Test message ${i}`,
                },
                replyToken: `reply-token-${i}`,
              },
            ],
          },
        };

        const response = {
          status: jest.fn().mockReturnThis(),
          json: jest.fn().mockReturnThis(),
          setHeader: jest.fn().mockReturnThis(),
        };

        promises.push(webhookHandler.handleWebhook(request, response));
      }

      // Execute all requests concurrently
      const startTime = Date.now();
      await Promise.all(promises);
      const duration = Date.now() - startTime;

      // Verify all requests completed successfully
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });
});

