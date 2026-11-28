import type { Request, Response, NextFunction } from 'express';
import { RegisterSchema, LoginSchema, ApiError } from '@travelx/contracts';

export function validateRegister(req: Request, _res: Response, next: NextFunction): void {
  const result = RegisterSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid registration data', result.error.errors);
  }
  req.body = result.data;
  next();
}

export function validateLogin(req: Request, _res: Response, next: NextFunction): void {
  const result = LoginSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.badRequest('Invalid login credentials', result.error.errors);
  }
  req.body = result.data;
  next();
}

