import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '@travelx/contracts';

export function validateSafeUrl(req: Request, _res: Response, next: NextFunction): void {
  // Prevent path traversal attempts
  if (req.url.includes('..') || req.url.includes('\\')) {
    throw ApiError.badRequest('Invalid URL pattern detected');
  }
  next();
}

