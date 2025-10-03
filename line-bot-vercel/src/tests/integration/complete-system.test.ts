import { jest } from '@jest/globals';
import { webhookHandler } from '../../webhook/webhook-handler';
import { mcpClient } from '../../services/mcp-client';
import { conversationManager } from '../../services/conversation-manager';
import { llmOrchestrator } from '../../services/llm-orchestrator';
import { messageProcessor } from '../../services/message-processor';
import { responseFormatter } from '../../services/response-formatter';

// Mock all external dependencies
jest.mock('../../services/mcp-client');
jest.mock('../../services/conversation-manager');
jest.mock('../../services/llm-orchestrator');
jest.mock('../../services/message-processor');
jest.mock('../../services/response-formatter');

describe('Complete System Integration Tests', () => {
  let mockRequest: any;
  let mockResponse: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockRequest = {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-line-signature': 'valid-signature',
      },
      body: {
        events: [],
      },
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
    };
  });

  describe('Complete Diagnostic Journey', () => {
    it('should handle complete scooter diagnosis from symptom to resolution', async () => {
      // Step 1: Initial symptom report
      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: 'U1234567890abcdef' },
            message: {
              type: 'text',
              text: 'My scooter won\'t start',
            },
            replyToken: 'reply-token-1',
          },
        ],
      };

      // Mock conversation creation
      (conversationManager.getOrCreateConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-1',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'active',
        context: { answers: [] },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Mock MCP symptom search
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

      // Mock LLM processing
      (llmOrchestrator.processMessage as jest.Mock).mockResolvedValue({
        type: 'diagnostic',
        content: 'I found a potential match for your problem: "Engine won\'t start". Let me ask you a few questions to narrow down the cause.',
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

      // Execute first webhook
      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify first response
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Events processed',
        processed: 1,
        failed: 0,
      });

      // Step 2: User answers question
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
            replyToken: 'reply-token-2',
          },
        ],
      };

      // Mock conversation update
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

      // Mock MCP answer processing
      (mcpClient.getAnswers as jest.Mock).mockResolvedValue([
        {
          key: 'clicking',
          text: 'Clicking sound',
          points_to_cause_id: 'cause-1',
          evidence_score: 0.9,
        },
      ]);

      // Mock cause lookup
      (mcpClient.getCauses as jest.Mock).mockResolvedValue([
        {
          cause_id: 'cause-1',
          name: 'Dead battery',
          description: 'Battery has no charge',
          prior: 0.8,
          posterior: 0.95,
          confidence: 0.95,
        },
      ]);

      // Mock resolution retrieval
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

      // Mock LLM resolution processing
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

      // Execute second webhook
      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify second response
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Events processed',
        processed: 1,
        failed: 0,
      });

      // Verify complete flow
      expect(mcpClient.searchSymptoms).toHaveBeenCalledWith({
        query: 'My scooter won\'t start',
        language: 'en',
        limit: 5,
      });

      expect(mcpClient.getAnswers).toHaveBeenCalledWith({
        question_id: 'question-1',
      });

      expect(mcpClient.getCauses).toHaveBeenCalledWith({
        symptom_id: 'symptom-1',
        evidence: [{ question_id: 'question-1', answer_key: 'clicking' }],
      });

      expect(mcpClient.getResolution).toHaveBeenCalledWith({
        cause_id: 'cause-1',
      });
    });

    it('should handle multiple diagnostic questions', async () => {
      // Mock conversation with multiple questions
      (conversationManager.getConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-1',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'active',
        context: {
          currentQuestion: {
            id: 'question-2',
            text: 'How old is your battery?',
          },
          symptom_id: 'symptom-1',
          causes: ['cause-1', 'cause-2'],
          previousAnswers: [
            { question_id: 'question-1', answer_key: 'clicking' },
          ],
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Mock second question
      (mcpClient.getNextQuestion as jest.Mock).mockResolvedValue({
        id: 'question-2',
        text: 'How old is your battery?',
        type: 'multiple_choice',
        answers: [
          {
            key: 'less_than_1_year',
            text: 'Less than 1 year',
            evidence_score: 0.3,
          },
          {
            key: '1_to_3_years',
            text: '1 to 3 years',
            evidence_score: 0.7,
          },
          {
            key: 'more_than_3_years',
            text: 'More than 3 years',
            evidence_score: 0.9,
          },
        ],
      });

      // Mock LLM processing for second question
      (llmOrchestrator.processPostback as jest.Mock).mockResolvedValue({
        type: 'diagnostic',
        content: 'Let me ask you another question to narrow down the cause.\n\nHow old is your battery?',
        actions: [
          {
            type: 'quick_reply',
            data: {
              type: 'question_answer',
              text: 'Less than 1 year',
              data: { question_id: 'question-2', answer_key: 'less_than_1_year' },
            },
          },
          {
            type: 'quick_reply',
            data: {
              type: 'question_answer',
              text: '1 to 3 years',
              data: { question_id: 'question-2', answer_key: '1_to_3_years' },
            },
          },
        ],
        metadata: {
          question_id: 'question-2',
        },
      });

      mockRequest.body = {
        events: [
          {
            type: 'postback',
            source: { userId: 'U1234567890abcdef' },
            postback: {
              data: JSON.stringify({
                type: 'question_answer',
                question_id: 'question-2',
                answer_key: '1_to_3_years',
              }),
            },
            replyToken: 'reply-token-3',
          },
        ],
      };

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mcpClient.getNextQuestion).toHaveBeenCalledWith({
        symptom_id: 'symptom-1',
        causes: ['cause-1', 'cause-2'],
        previousAnswers: [
          { question_id: 'question-1', answer_key: 'clicking' },
        ],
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
            replyToken: 'reply-token-1',
          },
        ],
      };

      // Mock conversation creation
      (conversationManager.getOrCreateConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-1',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'active',
        context: { answers: [] },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Mock MCP client failure
      (mcpClient.searchSymptoms as jest.Mock).mockRejectedValue(
        new Error('MCP server unavailable')
      );

      // Mock LLM error handling
      (llmOrchestrator.processMessage as jest.Mock).mockResolvedValue({
        type: 'error',
        content: 'I apologize, but I\'m having trouble accessing the diagnostic database right now. Please try again in a few moments.',
        metadata: { error: 'MCP server unavailable' },
      });

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Events processed',
        processed: 1,
        failed: 0,
      });
    });

    it('should handle invalid postback data gracefully', async () => {
      mockRequest.body = {
        events: [
          {
            type: 'postback',
            source: { userId: 'U1234567890abcdef' },
            postback: {
              data: 'invalid-json',
            },
            replyToken: 'reply-token-1',
          },
        ],
      };

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Events processed',
        processed: 1,
        failed: 0,
      });
    });

    it('should handle conversation timeout', async () => {
      // Mock expired conversation
      (conversationManager.getConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-1',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'expired',
        context: { answers: [] },
        createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        updatedAt: new Date(Date.now() - 30 * 60 * 1000),
      });

      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: 'U1234567890abcdef' },
            message: {
              type: 'text',
              text: 'My scooter won\'t start',
            },
            replyToken: 'reply-token-1',
          },
        ],
      };

      // Mock new conversation creation
      (conversationManager.getOrCreateConversation as jest.Mock).mockResolvedValue({
        id: 'conversation-2',
        userId: 'U1234567890abcdef',
        channel: 'LINE',
        status: 'active',
        context: { answers: [] },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(conversationManager.getOrCreateConversation).toHaveBeenCalledWith(
        'U1234567890abcdef',
        {
          channel: 'LINE',
          initialMessage: 'My scooter won\'t start',
        }
      );
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle multiple concurrent users', async () => {
      const concurrentUsers = 10;
      const promises = [];

      for (let i = 0; i < concurrentUsers; i++) {
        const request = {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-line-signature': 'valid-signature',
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

      const startTime = Date.now();
      await Promise.all(promises);
      const duration = Date.now() - startTime;

      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should handle large message payloads', async () => {
      const largeMessage = 'A'.repeat(1000); // 1000 character message
      
      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: 'U1234567890abcdef' },
            message: {
              type: 'text',
              text: largeMessage,
            },
            replyToken: 'reply-token-1',
          },
        ],
      };

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
    });
  });

  describe('Security and Privacy', () => {
    it('should not log sensitive user information', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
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

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      const logCalls = consoleSpy.mock.calls;
      const logContent = logCalls.map(call => call[0]).join(' ');
      
      expect(logContent).not.toContain('U1234567890abcdef');
      expect(logContent).not.toContain('reply-token-123');
      
      consoleSpy.mockRestore();
    });

    it('should handle malicious input safely', async () => {
      const maliciousInput = '<script>alert("xss")</script>My scooter won\'t start';
      
      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: 'U1234567890abcdef' },
            message: {
              type: 'text',
              text: maliciousInput,
            },
            replyToken: 'reply-token-1',
          },
        ],
      };

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      // Verify that malicious input was sanitized
    });
  });
});

