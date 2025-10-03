export declare const appConfig: {
    server: {
        port: number;
        host: string;
        nodeEnv: string;
    };
    supabase: {
        url: string;
        serviceRoleKey: string;
        anonKey: string;
    };
    mcp: {
        serverName: string;
        version: string;
        authToken: string;
    };
    redis: {
        url: string;
        host: string;
        port: number;
        password: string;
        db: number;
    };
    logging: {
        level: string;
        format: string;
        enableConsole: boolean;
        enableFile: boolean;
        filePath: string;
    };
    cache: {
        ttl: number;
        maxSize: number;
        enableRedis: boolean;
    };
    session: {
        timeout: number;
        cleanupInterval: number;
    };
    database: {
        connectionTimeout: number;
        queryTimeout: number;
        maxConnections: number;
    };
    security: {
        enableCors: boolean;
        corsOrigin: string;
        enableHelmet: boolean;
        rateLimitWindow: number;
        rateLimitMax: number;
    };
};
export default appConfig;
//# sourceMappingURL=index.d.ts.map