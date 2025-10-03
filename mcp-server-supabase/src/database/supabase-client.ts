import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { appConfig } from '../config';
import { databaseLogger } from '../utils/logger';

export class SupabaseClientManager {
  private client: SupabaseClient;
  private isConnected: boolean = false;

  constructor() {
    this.client = createClient(appConfig.supabase.url, appConfig.supabase.serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      db: {
        schema: 'public',
      },
    });
  }

  async connect(): Promise<void> {
    try {
      // Test connection with a simple query
      const { error } = await this.client.from('symptoms').select('count').limit(1);
      
      if (error) {
        throw new Error(`Database connection failed: ${error.message}`);
      }

      this.isConnected = true;
      databaseLogger.info('database_connected', {
        url: appConfig.supabase.url,
        schema: 'public',
      });
    } catch (error) {
      databaseLogger.error('database_connection_failed', {}, error as Error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      this.isConnected = false;
      databaseLogger.info('database_disconnected');
    }
  }

  getClient(): SupabaseClient {
    if (!this.isConnected) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.client;
  }

  isHealthy(): boolean {
    return this.isConnected;
  }

  async healthCheck(): Promise<{ healthy: boolean; error?: string }> {
    try {
      const { error } = await this.client.from('symptoms').select('count').limit(1);
      
      if (error) {
        return { healthy: false, error: error.message };
      }

      return { healthy: true };
    } catch (error) {
      return { healthy: false, error: (error as Error).message };
    }
  }
}

// Singleton instance
export const supabaseManager = new SupabaseClientManager();
