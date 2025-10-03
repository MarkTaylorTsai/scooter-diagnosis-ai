import { appConfig } from '../config';

class Logger {
  private serviceName: string = 'line-bot-vercel';

  private formatLogEntry(level: string, message: string, metadata?: object, error?: Error): any {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      service: this.serviceName,
      ...(metadata && { metadata }),
      ...(error && { error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } }),
    };
  }

  private shouldLog(level: string): boolean {
    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevel = levels.indexOf(appConfig.logging.level);
    const messageLevel = levels.indexOf(level);
    return messageLevel >= currentLevel;
  }

  private output(entry: any): void {
    if (!this.shouldLog(entry.level)) {
      return;
    }

    if (appConfig.logging.enableConsole) {
      if (appConfig.logging.format === 'json') {
        console.log(JSON.stringify(entry));
      } else {
        const timestamp = entry.timestamp;
        const level = entry.level.toUpperCase().padEnd(5);
        const service = entry.service;
        const message = entry.message;
        const metadata = entry.metadata ? ` ${JSON.stringify(entry.metadata)}` : '';
        const error = entry.error ? `\n${entry.error.stack}` : '';
        
        console.log(`${timestamp} ${level} [${service}] ${message}${metadata}${error}`);
      }
    }

    if (appConfig.logging.enableFile) {
      // In a real implementation, you would write to a file
      // For now, we'll just log to console
      console.log(`[FILE] ${JSON.stringify(entry)}`);
    }
  }

  debug(message: string, metadata?: object): void {
    this.output(this.formatLogEntry('debug', message, metadata));
  }

  info(message: string, metadata?: object): void {
    this.output(this.formatLogEntry('info', message, metadata));
  }

  warn(message: string, metadata?: object): void {
    this.output(this.formatLogEntry('warn', message, metadata));
  }

  error(message: string, metadata?: object, error?: Error): void {
    this.output(this.formatLogEntry('error', message, metadata, error));
  }

  // Specialized logging methods
  logWebhookEvent(eventType: string, metadata?: object): void {
    this.info('webhook_event', {
      event_type: eventType,
      ...metadata,
    });
  }

  logMessageProcessing(userId: string, messageType: string, metadata?: object): void {
    this.info('message_processing', {
      user_id: userId,
      message_type: messageType,
      ...metadata,
    });
  }

  logLLMRequest(request: any, metadata?: object): void {
    this.info('llm_request', {
      request_type: request.type,
      user_id: request.userId,
      ...metadata,
    });
  }

  logLLMResponse(response: any, metadata?: object): void {
    this.info('llm_response', {
      response_type: response.type,
      user_id: response.userId,
      ...metadata,
    });
  }

  logMCPCall(toolName: string, duration: number, metadata?: object): void {
    this.debug('mcp_call', {
      tool_name: toolName,
      duration_ms: duration,
      ...metadata,
    });
  }

  logConversationEvent(eventType: string, userId: string, metadata?: object): void {
    this.info('conversation_event', {
      event_type: eventType,
      user_id: userId,
      ...metadata,
    });
  }

  logError(error: Error, context?: object): void {
    this.error('application_error', context, error);
  }

  logPerformance(operation: string, duration: number, metadata?: object): void {
    this.info('performance_metric', {
      operation,
      duration_ms: duration,
      ...metadata,
    });
  }
}

// Create singleton instances for different components
export const webhookLogger = new Logger();
export const messageLogger = new Logger();
export const llmLogger = new Logger();
export const mcpLogger = new Logger();
export const conversationLogger = new Logger();
export const responseLogger = new Logger();

// Export the Logger class for custom loggers
export { Logger };

