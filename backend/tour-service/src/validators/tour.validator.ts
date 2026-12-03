import type { Request, Response, NextFunction } from 'express';
import { CreateTourSchema, UpdateTourSchema, ApiError } from '@travelx/contracts';

export function validateCreateTour(req: Request, _res: Response, next: NextFunction): void {
  const result = CreateTourSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid tour data', result.error.errors);
  }
  req.body = result.data;
  next();
}

export function validateUpdateTour(req: Request, _res: Response, next: NextFunction): void {
  const result = UpdateTourSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid tour update data', result.error.errors);
  }
  req.body = result.data;
  next();
}

