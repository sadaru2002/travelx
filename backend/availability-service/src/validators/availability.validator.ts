import type { Request, Response, NextFunction } from 'express';
import { CreateDepartureSchema, CreateHoldSchema, ReleaseHoldSchema, ApiError } from '@travelx/contracts';

export function validateCreateDeparture(req: Request, _res: Response, next: NextFunction): void {
  const result = CreateDepartureSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid departure schedule data', result.error.errors);
  }
  req.body = result.data;
  next();
}

export function validateCreateHold(req: Request, _res: Response, next: NextFunction): void {
  const result = CreateHoldSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid seat hold request', result.error.errors);
  }
  req.body = result.data;
  next();
}

export function validateReleaseHold(req: Request, _res: Response, next: NextFunction): void {
  const result = ReleaseHoldSchema.safeParse(req.body || {});
  if (!result.success) {
    throw ApiError.badRequest('Invalid release hold parameters', result.error.errors);
  }
  req.body = result.data;
  next();
}

