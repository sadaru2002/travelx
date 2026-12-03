import type { Request, Response, NextFunction } from 'express';
import { NotificationIngestSchema, ApiError } from '@travelx/contracts';

export function validateEventIngest(req: Request, _res: Response, next: NextFunction): void {
  const result = NotificationIngestSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid notification event ingest payload', result.error.errors);
  }
  req.body = result.data;
  next();
}

