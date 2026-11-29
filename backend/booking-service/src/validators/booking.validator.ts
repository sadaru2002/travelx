import type { Request, Response, NextFunction } from 'express';
import { CreateBookingSchema, OperatorDecisionSchema, ApiError } from '@travelx/contracts';

export function validateCreateBooking(req: Request, _res: Response, next: NextFunction): void {
  const result = CreateBookingSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid booking reservation request', result.error.errors);
  }
  req.body = result.data;
  next();
}

export function validateOperatorDecision(req: Request, _res: Response, next: NextFunction): void {
  const result = OperatorDecisionSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid operator decision', result.error.errors);
  }
  req.body = result.data;
  next();
}

