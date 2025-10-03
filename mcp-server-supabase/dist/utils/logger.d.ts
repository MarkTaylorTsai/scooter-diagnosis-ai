declare class Logger {
    private serviceName;
    private formatLogEntry;
    private shouldLog;
    private output;
    debug(message: string, metadata?: object): void;
    info(message: string, metadata?: object): void;
    warn(message: string, metadata?: object): void;
    error(message: string, metadata?: object, error?: Error): void;
    logToolCall(toolName: string, params: object, duration: number, metadata?: object): void;
    logDatabaseQuery(operation: string, duration: number, metadata?: object): void;
    logSessionEvent(sessionId: string, eventType: string, metadata?: object): void;
    logError(error: Error, context?: object): void;
    logPerformance(operation: string, duration: number, metadata?: object): void;
}
export declare const toolLogger: Logger;
export declare const databaseLogger: Logger;
export declare const sessionLogger: Logger;
export { Logger };
//# sourceMappingURL=logger.d.ts.map