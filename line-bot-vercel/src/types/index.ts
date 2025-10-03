// LINE Bot Types
export interface LineEvent {
  type: 'message' | 'postback' | 'follow' | 'unfollow';
  source: {
    userId: string;
    type: string;
  };
  message?: {
    type: string;
    text?: string;
  };
  postback?: {
    data: string;
  };
}

export interface WebhookRequest {
  events: LineEvent[];
  destination: string;
}

export interface LineReplyMessage {
  type: 'text' | 'template';
  text?: string;
  template?: {
    type: 'buttons';
    text: string;
    actions: Array<{
      type: 'postback';
      label: string;
      data: string;
    }>;
  };
}

// Diagnostic Session Types
export interface DiagnosticSession {
  sessionId: string;
  userId: string;
  channel: string;
  initialUserText: string;
  createdAt: Date;
  updatedAt: Date;
}

// Message Processor Types
export interface MessageProcessor {
  processMessage(userId: string, text: string): Promise<LineReplyMessage>;
  processPostback(userId: string, data: string): Promise<LineReplyMessage>;
}

// LLM Orchestrator Types
export interface LLMOrchestrator {
  processUserMessage(sessionId: string, userText: string): Promise<string>;
  getSystemPrompt(): string;
}

export interface MCPClientConfig {
  serverUrl: string;
  authToken: string;
  autoApprove: string[];
}

// Error Types
export interface ErrorResponse {
  error: string;
  code: number;
  details?: object;
  retry_after?: number;
}

export class LineBotError extends Error {
  constructor(
    message: string,
    public code: number,
    public details?: object
  ) {
    super(message);
    this.name = 'LineBotError';
  }
}

export class MCPClientError extends Error {
  constructor(
    message: string,
    public code: number,
    public details?: object
  ) {
    super(message);
    this.name = 'MCPClientError';
  }
}

export class LLMError extends Error {
  constructor(
    message: string,
    public code: number,
    public details?: object
  ) {
    super(message);
    this.name = 'LLMError';
  }
}
