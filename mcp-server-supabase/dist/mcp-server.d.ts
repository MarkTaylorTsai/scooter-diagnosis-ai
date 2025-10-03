declare class ScooterDiagnosisMCPServer {
    private server;
    private isInitialized;
    constructor();
    private setupToolHandlers;
    private handleSymptomSearch;
    private handleCauseLookup;
    private handleGetNextQuestion;
    private handleGetAnswers;
    private handleGetResolution;
    private handleCreateSession;
    private handleLogSessionEvent;
    private handleCloseSession;
    private setupErrorHandling;
    initialize(): Promise<void>;
    start(): Promise<void>;
    shutdown(): Promise<void>;
}
declare const server: ScooterDiagnosisMCPServer;
export default server;
//# sourceMappingURL=mcp-server.d.ts.map