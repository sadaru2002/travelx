import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { internalOnly } from '../middleware/auth.middleware.js';

export const internalRouter = Router();

internalRouter.get('/users/:id', internalOnly, authController.getInternalUser);

