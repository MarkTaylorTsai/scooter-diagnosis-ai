"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = exports.sessionLogger = exports.databaseLogger = exports.toolLogger = void 0;
const config_1 = require("../config");
class Logger {
    serviceName = 'mcp-server-supabase';
    formatLogEntry(level, message, metadata, error) {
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
    shouldLog(level) {
        const levels = ['debug', 'info', 'warn', 'error'];
        const currentLevel = levels.indexOf(config_1.appConfig.logging.level);
        const messageLevel = levels.indexOf(level);
        return messageLevel >= currentLevel;
    }
    output(entry) {
        if (!this.shouldLog(entry.level)) {
            return;
        }
        if (config_1.appConfig.logging.enableConsole) {
            if (config_1.appConfig.logging.format === 'json') {
                console.log(JSON.stringify(entry));
            }
            else {
                const timestamp = entry.timestamp;
                const level = entry.level.toUpperCase().padEnd(5);
                const service = entry.service;
                const message = entry.message;
                const metadata = entry.metadata ? ` ${JSON.stringify(entry.metadata)}` : '';
                const error = entry.error ? `\n${entry.error.stack}` : '';
                console.log(`${timestamp} ${level} [${service}] ${message}${metadata}${error}`);
            }
        }
        if (config_1.appConfig.logging.enableFile) {
            console.log(`[FILE] ${JSON.stringify(entry)}`);
        }
    }
    debug(message, metadata) {
        this.output(this.formatLogEntry('debug', message, metadata));
    }
    info(message, metadata) {
        this.output(this.formatLogEntry('info', message, metadata));
    }
    warn(message, metadata) {
        this.output(this.formatLogEntry('warn', message, metadata));
    }
    error(message, metadata, error) {
        this.output(this.formatLogEntry('error', message, metadata, error));
    }
    logToolCall(toolName, params, duration, metadata) {
        this.info('tool_call_completed', {
            tool_name: toolName,
            params,
            duration_ms: duration,
            ...metadata,
        });
    }
    logDatabaseQuery(operation, duration, metadata) {
        this.debug('database_query_completed', {
            operation,
            duration_ms: duration,
            ...metadata,
        });
    }
    logSessionEvent(sessionId, eventType, metadata) {
        this.info('session_event', {
            session_id: sessionId,
            event_type: eventType,
            ...metadata,
        });
    }
    logError(error, context) {
        this.error('application_error', context, error);
    }
    logPerformance(operation, duration, metadata) {
        this.info('performance_metric', {
            operation,
            duration_ms: duration,
            ...metadata,
        });
    }
}
exports.Logger = Logger;
exports.toolLogger = new Logger();
exports.databaseLogger = new Logger();
exports.sessionLogger = new Logger();
//# sourceMappingURL=logger.js.map