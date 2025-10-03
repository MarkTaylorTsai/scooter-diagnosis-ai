"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.supabaseManager = exports.SupabaseClientManager = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const config_1 = require("../config");
const logger_1 = require("../utils/logger");
class SupabaseClientManager {
    client;
    isConnected = false;
    constructor() {
        this.client = (0, supabase_js_1.createClient)(config_1.appConfig.supabase.url, config_1.appConfig.supabase.serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
            db: {
                schema: 'public',
            },
        });
    }
    async connect() {
        try {
            const { error } = await this.client.from('symptoms').select('count').limit(1);
            if (error) {
                throw new Error(`Database connection failed: ${error.message}`);
            }
            this.isConnected = true;
            logger_1.databaseLogger.info('database_connected', {
                url: config_1.appConfig.supabase.url,
                schema: 'public',
            });
        }
        catch (error) {
            logger_1.databaseLogger.error('database_connection_failed', {}, error);
            throw error;
        }
    }
    async disconnect() {
        if (this.isConnected) {
            this.isConnected = false;
            logger_1.databaseLogger.info('database_disconnected');
        }
    }
    getClient() {
        if (!this.isConnected) {
            throw new Error('Database not connected. Call connect() first.');
        }
        return this.client;
    }
    isHealthy() {
        return this.isConnected;
    }
    async healthCheck() {
        try {
            const { error } = await this.client.from('symptoms').select('count').limit(1);
            if (error) {
                return { healthy: false, error: error.message };
            }
            return { healthy: true };
        }
        catch (error) {
            return { healthy: false, error: error.message };
        }
    }
}
exports.SupabaseClientManager = SupabaseClientManager;
exports.supabaseManager = new SupabaseClientManager();
//# sourceMappingURL=supabase-client.js.map