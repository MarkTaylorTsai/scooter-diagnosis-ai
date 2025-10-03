import { Request, Response, NextFunction } from 'express';
import { webhookLogger } from '../utils/logger';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export class ErrorHandler {
  static handleError(error: AppError, req: Request, res: Response, next: NextFunction): void {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';

    webhookLogger.error('error_handled', {
      status_code: statusCode,
      message,
      url: req.url,
      method: req.method,
      user_agent: req.get('User-Agent'),
      ip: req.ip,
    }, error);

    // Don't leak error details in production
    const isDevelopment = process.env.NODE_ENV === 'development';
    const errorResponse = {
      error: message,
      ...(isDevelopment && { stack: error.stack }),
    };

    res.status(statusCode).json(errorResponse);
  }

  static handleAsyncError(fn: Function) {
    return (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }

  static createError(message: string, statusCode: number = 500): AppError {
    const error: AppError = new Error(message);
    error.statusCode = statusCode;
    error.isOperational = true;
    return error;
  }

  static handleUncaughtException(): void {
    process.on('uncaughtException', (error: Error) => {
      webhookLogger.error('uncaught_exception', {}, error);
      process.exit(1);
    });
  }

  static handleUnhandledRejection(): void {
    process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
      webhookLogger.error('unhandled_rejection', {
        reason: String(reason),
        promise: String(promise),
      });
      process.exit(1);
    });
  }

  static handleSIGTERM(): void {
    process.on('SIGTERM', () => {
      webhookLogger.info('sigterm_received');
      process.exit(0);
    });
  }

  static handleSIGINT(): void {
    process.on('SIGINT', () => {
      webhookLogger.info('sigint_received');
      process.exit(0);
    });
  }
}

export const errorHandler = ErrorHandler;

