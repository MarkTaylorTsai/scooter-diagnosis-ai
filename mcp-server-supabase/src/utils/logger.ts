import { appConfig } from '../config';
import { LogEntry } from '../types';

class Logger {
  private serviceName: string = 'mcp-server-supabase';

  private formatLogEntry(level: string, message: string, metadata?: object, error?: Error): LogEntry {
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
      } as Error }),
    };
  }

  private shouldLog(level: string): boolean {
    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevel = levels.indexOf(appConfig.logging.level);
    const messageLevel = levels.indexOf(level);
    return messageLevel >= currentLevel;
  }

  private output(entry: LogEntry): void {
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
  logToolCall(toolName: string, params: object, duration: number, metadata?: object): void {
    this.info('tool_call_completed', {
      tool_name: toolName,
      params,
      duration_ms: duration,
      ...metadata,
    });
  }

  logDatabaseQuery(operation: string, duration: number, metadata?: object): void {
    this.debug('database_query_completed', {
      operation,
      duration_ms: duration,
      ...metadata,
    });
  }

  logSessionEvent(sessionId: string, eventType: string, metadata?: object): void {
    this.info('session_event', {
      session_id: sessionId,
      event_type: eventType,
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

// Create singleton instances
export const toolLogger = new Logger();
export const databaseLogger = new Logger();
export const sessionLogger = new Logger();

// Export the Logger class for custom loggers
export { Logger };