import { Request, Response, NextFunction } from 'express';
import { webhookLogger } from '../utils/logger';

export interface MonitoringData {
  requestCount: number;
  responseTime: number;
  errorCount: number;
  lastRequest: Date;
}

export class MonitoringMiddleware {
  private static data: MonitoringData = {
    requestCount: 0,
    responseTime: 0,
    errorCount: 0,
    lastRequest: new Date(),
  };

  static requestLogger() {
    return (req: Request, res: Response, next: NextFunction) => {
      const startTime = Date.now();
      
      // Log request
      webhookLogger.info('request_received', {
        method: req.method,
        url: req.url,
        user_agent: req.get('User-Agent'),
        ip: req.ip,
        content_length: req.get('Content-Length'),
      });

      // Override res.end to log response
      const originalEnd = res.end;
      res.end = function(chunk?: any, encoding?: any) {
        const duration = Date.now() - startTime;
        
        // Update monitoring data
        MonitoringMiddleware.data.requestCount++;
        MonitoringMiddleware.data.responseTime = duration;
        MonitoringMiddleware.data.lastRequest = new Date();

        // Log response
        webhookLogger.info('response_sent', {
          method: req.method,
          url: req.url,
          status_code: res.statusCode,
          duration_ms: duration,
          content_length: res.get('Content-Length'),
        });

        // Call original end
        originalEnd.call(this, chunk, encoding);
      };

      next();
    };
  }

  static errorLogger() {
    return (error: Error, req: Request, res: Response, next: NextFunction) => {
      // Update error count
      MonitoringMiddleware.data.errorCount++;

      // Log error
      webhookLogger.error('request_error', {
        method: req.method,
        url: req.url,
        error_message: error.message,
        error_stack: error.stack,
      }, error);

      next(error);
    };
  }

  static healthCheck() {
    return (req: Request, res: Response, next: NextFunction) => {
      if (req.path === '/health') {
        const uptime = process.uptime();
        const memoryUsage = process.memoryUsage();
        
        const healthData = {
          status: 'healthy',
          uptime: Math.floor(uptime),
          memory: {
            rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
            heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
            heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
            external: Math.round(memoryUsage.external / 1024 / 1024), // MB
          },
          monitoring: MonitoringMiddleware.data,
          timestamp: new Date().toISOString(),
        };

        res.json(healthData);
        return;
      }

      next();
    };
  }

  static metrics() {
    return (req: Request, res: Response, next: NextFunction) => {
      if (req.path === '/metrics') {
        const uptime = process.uptime();
        const memoryUsage = process.memoryUsage();
        
        const metrics = {
          uptime: Math.floor(uptime),
          memory: memoryUsage,
          monitoring: MonitoringMiddleware.data,
          timestamp: new Date().toISOString(),
        };

        res.json(metrics);
        return;
      }

      next();
    };
  }

  static getData(): MonitoringData {
    return { ...MonitoringMiddleware.data };
  }

  static resetData(): void {
    MonitoringMiddleware.data = {
      requestCount: 0,
      responseTime: 0,
      errorCount: 0,
      lastRequest: new Date(),
    };
  }
}

export const monitoringMiddleware = MonitoringMiddleware;

