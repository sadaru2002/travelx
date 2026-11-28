import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { validateRegister, validateLogin } from '../validators/auth.validator.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

export const authRouter = Router();

authRouter.post('/register', validateRegister, authController.register);
authRouter.post('/login', validateLogin, authController.login);
authRouter.get('/me', authenticate, authController.me);
authRouter.get('/operators/pending', authenticate, authorize('admin'), authController.getPendingOperators);
authRouter.post('/operators/:id/approve', authenticate, authorize('admin'), authController.approveOperator);

