import type { Request, Response, NextFunction } from 'express';
import { authService, AuthService } from '../services/auth.service.js';
import { ApiError, assertObjectId } from '@travelx/contracts';

export class AuthController {
  constructor(private service: AuthService = authService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.register(req.body);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.login(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const user = await this.service.getCurrentUser(req.user.sub);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };

  getPendingOperators = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const operators = await this.service.getPendingOperators();
      res.json({ operators });
    } catch (err) {
      next(err);
    }
  };

  approveOperator = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = assertObjectId(String(req.params['id']));
      const user = await this.service.approveOperator(id);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };

  getInternalUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = assertObjectId(String(req.params['id']));
      const user = await this.service.getInternalUser(id);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };
}

export const authController = new AuthController();
