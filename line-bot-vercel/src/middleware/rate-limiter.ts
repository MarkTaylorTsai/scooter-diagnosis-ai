import { Request, Response, NextFunction } from 'express';
import { appConfig } from '../config';
import { webhookLogger } from '../utils/logger';

interface RateLimitInfo {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private requests: Map<string, RateLimitInfo> = new Map();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      if (!appConfig.security.enableRateLimiting) {
        return next();
      }

      const clientId = this.getClientId(req);
      const now = Date.now();
      const windowMs = appConfig.security.rateLimitWindow;
      const maxRequests = appConfig.security.rateLimitMax;

      // Get or create rate limit info for this client
      let rateLimitInfo = this.requests.get(clientId);
      
      if (!rateLimitInfo || now > rateLimitInfo.resetTime) {
        // Create new rate limit window
        rateLimitInfo = {
          count: 0,
          resetTime: now + windowMs,
        };
        this.requests.set(clientId, rateLimitInfo);
      }

      // Check if limit exceeded
      if (rateLimitInfo.count >= maxRequests) {
        webhookLogger.warn('rate_limit_exceeded', {
          client_id: clientId,
          count: rateLimitInfo.count,
          max_requests: maxRequests,
          reset_time: new Date(rateLimitInfo.resetTime).toISOString(),
        });

        res.status(429).json({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: Math.ceil((rateLimitInfo.resetTime - now) / 1000),
        });
        return;
      }

      // Increment request count
      rateLimitInfo.count++;

      // Add rate limit headers
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - rateLimitInfo.count));
      res.setHeader('X-RateLimit-Reset', new Date(rateLimitInfo.resetTime).toISOString());

      next();
    };
  }

  private getClientId(req: Request): string {
    // Use IP address as client identifier
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    return ip;
  }

  private cleanup(): void {
    const now = Date.now();
    const expiredClients: string[] = [];

    for (const [clientId, info] of this.requests.entries()) {
      if (now > info.resetTime) {
        expiredClients.push(clientId);
      }
    }

    for (const clientId of expiredClients) {
      this.requests.delete(clientId);
    }

    if (expiredClients.length > 0) {
      webhookLogger.debug('rate_limit_cleanup', {
        expired_clients: expiredClients.length,
        total_clients: this.requests.size,
      });
    }
  }

  getStats(): any {
    return {
      totalClients: this.requests.size,
      activeClients: Array.from(this.requests.values()).filter(info => 
        Date.now() <= info.resetTime
      ).length,
    };
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.requests.clear();
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter();

