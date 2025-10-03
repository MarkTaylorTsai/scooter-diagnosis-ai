import { SupabaseClient } from '@supabase/supabase-js';
export declare class SupabaseClientManager {
    private client;
    private isConnected;
    constructor();
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    getClient(): SupabaseClient;
    isHealthy(): boolean;
    healthCheck(): Promise<{
        healthy: boolean;
        error?: string;
    }>;
}
export declare const supabaseManager: SupabaseClientManager;
//# sourceMappingURL=supabase-client.d.ts.map