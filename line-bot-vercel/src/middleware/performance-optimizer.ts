import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface PerformanceMetrics {
  requestCount: number;
  averageResponseTime: number;
  slowestRequest: number;
  errorRate: number;
  cacheHitRate: number;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class PerformanceOptimizer {
  private metrics: PerformanceMetrics = {
    requestCount: 0,
    averageResponseTime: 0,
    slowestRequest: 0,
    errorRate: 0,
    cacheHitRate: 0,
  };

  private cache = new Map<string, CacheEntry<any>>();
  private responseTimes: number[] = [];
  private errorCount = 0;
  private cacheHits = 0;
  private cacheMisses = 0;

  // Connection pooling for MCP client
  private mcpConnections: Map<string, any> = new Map();
  private maxConnections = 10;

  // Request deduplication
  private pendingRequests = new Map<string, Promise<any>>();

  /**
   * Middleware for performance monitoring
   */
  public performanceMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    const requestId = this.generateRequestId();

    // Add request ID to headers for tracing
    res.setHeader('X-Request-ID', requestId);

    // Override res.json to capture response time
    const originalJson = res.json;
    res.json = (body: any) => {
      const responseTime = Date.now() - startTime;
      this.recordResponseTime(responseTime);
      
      // Add performance headers
      res.setHeader('X-Response-Time', `${responseTime}ms`);
      res.setHeader('X-Cache-Status', res.getHeader('X-Cache-Status') || 'MISS');
      
      return originalJson.call(res, body);
    };

    // Track errors
    res.on('finish', () => {
      if (res.statusCode >= 400) {
        this.recordError();
      }
    });

    next();
  };

  /**
   * Cache middleware for frequently accessed data
   */
  public cacheMiddleware = (ttl: number = 300000) => { // 5 minutes default
    return (req: Request, res: Response, next: NextFunction) => {
      const cacheKey = this.generateCacheKey(req);
      const cached = this.getFromCache(cacheKey);

      if (cached) {
        res.setHeader('X-Cache-Status', 'HIT');
        res.setHeader('X-Cache-TTL', Math.floor((cached.timestamp + cached.ttl - Date.now()) / 1000).toString());
        return res.json(cached.data);
      }

      // Store original json method
      const originalJson = res.json;
      res.json = (body: any) => {
        // Cache successful responses
        if (res.statusCode < 400) {
          this.setCache(cacheKey, body, ttl);
        }
        res.setHeader('X-Cache-Status', 'MISS');
        return originalJson.call(res, body);
      };

      next();
    };
  };

  /**
   * Connection pooling for MCP client
   */
  public getMCPConnection = async (endpoint: string): Promise<any> => {
    if (this.mcpConnections.has(endpoint)) {
      return this.mcpConnections.get(endpoint);
    }

    if (this.mcpConnections.size >= this.maxConnections) {
      // Remove oldest connection
      const oldestKey = this.mcpConnections.keys().next().value;
      this.mcpConnections.delete(oldestKey);
    }

    // Create new connection
    const connection = await this.createMCPConnection(endpoint);
    this.mcpConnections.set(endpoint, connection);
    
    return connection;
  };

  /**
   * Request deduplication to prevent duplicate requests
   */
  public deduplicateRequest = <T>(
    key: string,
    requestFn: () => Promise<T>
  ): Promise<T> => {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key);
    }

    const promise = requestFn().finally(() => {
      this.pendingRequests.delete(key);
    });

    this.pendingRequests.set(key, promise);
    return promise;
  };

  /**
   * Batch multiple requests together
   */
  public batchRequests = async <T>(
    requests: Array<() => Promise<T>>,
    batchSize: number = 5
  ): Promise<T[]> => {
    const results: T[] = [];
    
    for (let i = 0; i < requests.length; i += batchSize) {
      const batch = requests.slice(i, i + batchSize);
      const batchResults = await Promise.all(batch.map(req => req()));
      results.push(...batchResults);
    }
    
    return results;
  };

  /**
   * Warm-up function for serverless functions
   */
  public warmup = async (): Promise<void> => {
    logger.info('Starting application warmup');
    
    try {
      // Pre-warm MCP connections
      const mcpEndpoints = [
        process.env.MCP_SERVER_URL + '/tools/symptom_search',
        process.env.MCP_SERVER_URL + '/tools/cause_lookup',
        process.env.MCP_SERVER_URL + '/tools/get_next_question',
      ];

      await Promise.all(
        mcpEndpoints.map(endpoint => this.getMCPConnection(endpoint))
      );

      // Pre-load common data
      await this.preloadCommonData();

      logger.info('Application warmup completed');
    } catch (error) {
      logger.error('Warmup failed', { error });
    }
  };

  /**
   * Get current performance metrics
   */
  public getMetrics = (): PerformanceMetrics => {
    this.updateMetrics();
    return { ...this.metrics };
  };

  /**
   * Reset performance metrics
   */
  public resetMetrics = (): void => {
    this.metrics = {
      requestCount: 0,
      averageResponseTime: 0,
      slowestRequest: 0,
      errorRate: 0,
      cacheHitRate: 0,
    };
    this.responseTimes = [];
    this.errorCount = 0;
    this.cacheHits = 0;
    this.cacheMisses = 0;
  };

  /**
   * Health check with performance data
   */
  public healthCheck = (): any => {
    const metrics = this.getMetrics();
    const memoryUsage = process.memoryUsage();
    
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      performance: {
        ...metrics,
        memory: {
          rss: memoryUsage.rss,
          heapTotal: memoryUsage.heapTotal,
          heapUsed: memoryUsage.heapUsed,
          external: memoryUsage.external,
        },
        uptime: process.uptime(),
      },
      cache: {
        size: this.cache.size,
        hitRate: this.cacheHits / (this.cacheHits + this.cacheMisses) || 0,
      },
    };
  };

  // Private methods

  private generateRequestId = (): string => {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  private generateCacheKey = (req: Request): string => {
    const { method, url, query } = req;
    return `${method}:${url}:${JSON.stringify(query)}`;
  };

  private getFromCache = <T>(key: string): CacheEntry<T> | null => {
    const entry = this.cache.get(key);
    if (!entry) {
      this.cacheMisses++;
      return null;
    }

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      this.cacheMisses++;
      return null;
    }

    this.cacheHits++;
    return entry;
  };

  private setCache = <T>(key: string, data: T, ttl: number): void => {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  };

  private recordResponseTime = (time: number): void => {
    this.responseTimes.push(time);
    this.metrics.requestCount++;
    
    // Keep only last 1000 response times
    if (this.responseTimes.length > 1000) {
      this.responseTimes.shift();
    }
  };

  private recordError = (): void => {
    this.errorCount++;
  };

  private updateMetrics = (): void => {
    if (this.responseTimes.length > 0) {
      this.metrics.averageResponseTime = 
        this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length;
      this.metrics.slowestRequest = Math.max(...this.responseTimes);
    }

    if (this.metrics.requestCount > 0) {
      this.metrics.errorRate = this.errorCount / this.metrics.requestCount;
    }

    if (this.cacheHits + this.cacheMisses > 0) {
      this.metrics.cacheHitRate = this.cacheHits / (this.cacheHits + this.cacheMisses);
    }
  };

  private createMCPConnection = async (endpoint: string): Promise<any> => {
    // Implementation would create a persistent connection to MCP server
    // This is a placeholder for the actual connection logic
    return {
      endpoint,
      connected: true,
      createdAt: Date.now(),
    };
  };

  private preloadCommonData = async (): Promise<void> => {
    // Pre-load common symptoms and causes
    const commonSearches = [
      'engine won\'t start',
      'battery dead',
      'brake problem',
      'tire flat',
      'light not working',
    ];

    // This would pre-load data into cache
    logger.info('Preloading common diagnostic data');
  };
}

export const performanceOptimizer = new PerformanceOptimizer();

