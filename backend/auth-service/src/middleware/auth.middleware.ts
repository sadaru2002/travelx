import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError, Principal, UserRole } from '@travelx/contracts';
import { config } from '../config/environment.js';

declare global {
  namespace Express {
    interface Request {
      user?: Principal;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Authorization header missing or invalid');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret, {
      algorithms: ['HS256']
    }) as Principal;

    if (!decoded || !decoded.sub || !decoded.role) {
      throw ApiError.unauthorized('Malformed token payload');
    }

    req.user = decoded;
    next();
  } catch (err: unknown) {
    if (err instanceof ApiError) return next(err);
    next(ApiError.unauthorized('Invalid or expired authentication session'));
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden(`Access restricted to roles: ${allowedRoles.join(', ')}`));
    }
    next();
  };
}

export function internalOnly(req: Request, _res: Response, next: NextFunction): void {
  const serviceKey = req.header('x-service-key');
  if (!serviceKey || serviceKey !== config.serviceKey) {
    return next(ApiError.forbidden('Internal service access denied'));
  }
  next();
}

