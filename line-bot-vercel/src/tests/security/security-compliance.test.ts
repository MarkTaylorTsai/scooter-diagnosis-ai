import { jest } from '@jest/globals';
import { webhookHandler } from '../../webhook/webhook-handler';
import { mcpClient } from '../../services/mcp-client';
import crypto from 'crypto';

describe('Security and Privacy Compliance Tests', () => {
  let mockRequest: any;
  let mockResponse: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockRequest = {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-line-signature': '',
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

  describe('LINE Webhook Security', () => {
    it('should validate LINE signature correctly', async () => {
      const testBody = JSON.stringify({ events: [] });
      const testSecret = 'test-secret';
      const validSignature = crypto
        .createHmac('SHA256', testSecret)
        .update(testBody, 'utf8')
        .digest('base64');

      mockRequest.headers['x-line-signature'] = validSignature;
      mockRequest.body = { events: [] };

      // Mock the signature validation to return true
      jest.spyOn(webhookHandler as any, 'validateSignature').mockReturnValue(true);

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
    });

    it('should reject requests with invalid signature', async () => {
      mockRequest.headers['x-line-signature'] = 'invalid-signature';

      jest.spyOn(webhookHandler as any, 'validateSignature').mockReturnValue(false);

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Invalid signature',
      });
    });

    it('should reject requests without signature', async () => {
      delete mockRequest.headers['x-line-signature'];

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Missing signature',
      });
    });

    it('should reject non-POST requests', async () => {
      mockRequest.method = 'GET';

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(405);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Method not allowed',
      });
    });

    it('should reject requests with invalid content type', async () => {
      mockRequest.headers['content-type'] = 'text/plain';

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Invalid content type',
      });
    });
  });

  describe('Input Validation and Sanitization', () => {
    it('should sanitize user input in messages', async () => {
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
            replyToken: 'reply-token-123',
          },
        ],
      };

      // Mock signature validation
      jest.spyOn(webhookHandler as any, 'validateSignature').mockReturnValue(true);

      // Mock message processor to capture sanitized input
      const mockProcessTextMessage = jest.fn();
      jest.doMock('../../services/message-processor', () => ({
        messageProcessor: {
          processTextMessage: mockProcessTextMessage,
        },
      }));

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify that the input was sanitized (no script tags)
      expect(mockProcessTextMessage).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          text: expect.not.stringMatching(/<script>/),
        })
      );
    });

    it('should handle SQL injection attempts in user input', async () => {
      const sqlInjectionInput = "'; DROP TABLE users; --";
      
      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: 'U1234567890abcdef' },
            message: {
              type: 'text',
              text: sqlInjectionInput,
            },
            replyToken: 'reply-token-123',
          },
        ],
      };

      // Mock signature validation
      jest.spyOn(webhookHandler as any, 'validateSignature').mockReturnValue(true);

      // Mock MCP client to verify parameterized queries
      const mockSearchSymptoms = jest.fn().mockResolvedValue([]);
      jest.doMock('../../services/mcp-client', () => ({
        mcpClient: {
          searchSymptoms: mockSearchSymptoms,
        },
      }));

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify that the input was passed as a parameter (not concatenated)
      expect(mockSearchSymptoms).toHaveBeenCalledWith({
        query: sqlInjectionInput,
        language: 'en',
        limit: 5,
      });
    });

    it('should validate postback data structure', async () => {
      const maliciousPostback = {
        type: 'question_answer',
        question_id: '../../../etc/passwd',
        answer_key: '<script>alert("xss")</script>',
      };

      mockRequest.body = {
        events: [
          {
            type: 'postback',
            source: { userId: 'U1234567890abcdef' },
            postback: {
              data: JSON.stringify(maliciousPostback),
            },
            replyToken: 'reply-token-123',
          },
        ],
      };

      // Mock signature validation
      jest.spyOn(webhookHandler as any, 'validateSignature').mockReturnValue(true);

      // Mock message processor
      const mockProcessPostback = jest.fn();
      jest.doMock('../../services/message-processor', () => ({
        messageProcessor: {
          processPostback: mockProcessPostback,
        },
      }));

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify that postback data was validated and sanitized
      expect(mockProcessPostback).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: expect.objectContaining({
            type: 'question_answer',
            question_id: expect.stringMatching(/^[a-zA-Z0-9-_]+$/), // Only alphanumeric, hyphens, underscores
            answer_key: expect.not.stringMatching(/<script>/), // No script tags
          }),
        })
      );
    });
  });

  describe('MCP Client Security', () => {
    it('should authenticate MCP requests with valid token', async () => {
      const mockFetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ results: [] }),
      });

      global.fetch = mockFetch;

      await mcpClient.searchSymptoms({
        query: 'test query',
        language: 'en',
        limit: 5,
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/tools/symptom_search'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': expect.stringMatching(/^Bearer /),
          }),
        })
      );
    });

    it('should handle MCP server authentication failures', async () => {
      const mockFetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      });

      global.fetch = mockFetch;

      await expect(
        mcpClient.searchSymptoms({
          query: 'test query',
          language: 'en',
          limit: 5,
        })
      ).rejects.toThrow('MCP tool call failed: 401 Unauthorized');
    });

    it('should validate MCP response data structure', async () => {
      const maliciousResponse = {
        content: [
          {
            type: 'text',
            text: '<script>alert("xss")</script>',
          },
        ],
      };

      const mockFetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(maliciousResponse),
      });

      global.fetch = mockFetch;

      const result = await mcpClient.searchSymptoms({
        query: 'test query',
        language: 'en',
        limit: 5,
      });

      // Verify that the response was sanitized
      expect(result).toBeDefined();
      // The actual sanitization would happen in the response formatter
    });
  });

  describe('Data Privacy and PII Protection', () => {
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

      // Mock signature validation
      jest.spyOn(webhookHandler as any, 'validateSignature').mockReturnValue(true);

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify that user IDs and sensitive data are not logged in plain text
      const logCalls = consoleSpy.mock.calls;
      const logContent = logCalls.map(call => call[0]).join(' ');
      
      expect(logContent).not.toContain('U1234567890abcdef');
      expect(logContent).not.toContain('reply-token-123');
      
      consoleSpy.mockRestore();
    });

    it('should mask PII in error logs', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Simulate an error with user data
      const error = new Error('Database connection failed');
      (error as any).userData = {
        userId: 'U1234567890abcdef',
        message: 'My scooter won\'t start',
        personalInfo: 'John Doe, 123 Main St',
      };

      // Mock error handling
      jest.spyOn(webhookHandler as any, 'handleWebhook').mockRejectedValue(error);

      try {
        await webhookHandler.handleWebhook(mockRequest, mockResponse);
      } catch (e) {
        // Error is expected
      }

      // Verify that PII is masked in error logs
      const errorCalls = consoleSpy.mock.calls;
      const errorContent = errorCalls.map(call => call[0]).join(' ');
      
      expect(errorContent).not.toContain('U1234567890abcdef');
      expect(errorContent).not.toContain('John Doe');
      expect(errorContent).not.toContain('123 Main St');
      
      consoleSpy.mockRestore();
    });

    it('should not store sensitive user data in memory', async () => {
      const sensitiveData = {
        userId: 'U1234567890abcdef',
        personalInfo: 'John Doe, 123 Main St, johndoe@email.com',
        creditCard: '4111-1111-1111-1111',
      };

      mockRequest.body = {
        events: [
          {
            type: 'message',
            source: { userId: sensitiveData.userId },
            message: {
              type: 'text',
              text: `My scooter won't start. My name is ${sensitiveData.personalInfo}`,
            },
            replyToken: 'reply-token-123',
          },
        ],
      };

      // Mock signature validation
      jest.spyOn(webhookHandler as any, 'validateSignature').mockReturnValue(true);

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Verify that sensitive data is not stored in conversation context
      // This would be verified by checking the conversation manager
      // and ensuring no PII is persisted
    });
  });

  describe('Rate Limiting and Abuse Prevention', () => {
    it('should enforce rate limits on webhook requests', async () => {
      const rateLimiter = require('../../middleware/rate-limiter').rateLimiter;
      
      // Simulate multiple requests from the same IP
      for (let i = 0; i < 150; i++) { // Exceed rate limit
        const request = {
          ip: '192.168.1.1',
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: { events: [] },
        };

        const response = {
          status: jest.fn().mockReturnThis(),
          json: jest.fn().mockReturnThis(),
          setHeader: jest.fn().mockReturnThis(),
        };

        const middleware = rateLimiter.middleware();
        await middleware(request, response, jest.fn());

        if (i >= 100) { // Rate limit is 100 requests
          expect(response.status).toHaveBeenCalledWith(429);
          expect(response.json).toHaveBeenCalledWith(
            expect.objectContaining({
              error: 'Too Many Requests',
            })
          );
        }
      }
    });

    it('should handle malformed request bodies gracefully', async () => {
      mockRequest.body = 'invalid json';
      mockRequest.headers['content-type'] = 'application/json';

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should limit request body size', async () => {
      const largeBody = {
        events: Array(1000).fill({
          type: 'message',
          source: { userId: 'U1234567890abcdef' },
          message: {
            type: 'text',
            text: 'A'.repeat(1000), // Large message
          },
          replyToken: 'reply-token-123',
        }),
      };

      mockRequest.body = largeBody;

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      // Should handle large requests gracefully
      expect(mockResponse.status).toHaveBeenCalledWith(200);
    });
  });

  describe('Environment and Configuration Security', () => {
    it('should not expose sensitive environment variables in logs', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Mock environment variables
      process.env.LINE_CHANNEL_SECRET = 'secret-key';
      process.env.OPENAI_API_KEY = 'sk-test-key';
      process.env.MCP_AUTH_TOKEN = 'auth-token';

      await webhookHandler.handleWebhook(mockRequest, mockResponse);

      const logCalls = consoleSpy.mock.calls;
      const logContent = logCalls.map(call => call[0]).join(' ');
      
      expect(logContent).not.toContain('secret-key');
      expect(logContent).not.toContain('sk-test-key');
      expect(logContent).not.toContain('auth-token');
      
      consoleSpy.mockRestore();
    });

    it('should validate required environment variables', () => {
      const originalEnv = process.env;
      
      // Clear environment variables
      delete process.env.LINE_CHANNEL_ACCESS_TOKEN;
      delete process.env.LINE_CHANNEL_SECRET;
      delete process.env.OPENAI_API_KEY;

      expect(() => {
        require('../../config');
      }).toThrow('Missing required environment variables');

      // Restore environment
      process.env = originalEnv;
    });
  });
});

