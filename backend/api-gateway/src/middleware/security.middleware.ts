import type { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import { config } from '../config/environment.js';

export const helmetMiddleware = helmet();

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  const origin = req.headers.origin;

  // Enforce origin matching on mutating state requests when origin is provided
  if (mutatingMethods.includes(req.method) && origin && !config.allowedOrigins.includes(origin)) {
    res.status(403).json({
      error: 'Cross-origin request blocked by CSRF security policy',
      code: 'FORBIDDEN'
    });
    return;
  }

  next();
}

