import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller.js';
import { validateEventIngest } from '../validators/notification.validator.js';
import { internalOnly } from '../middleware/auth.middleware.js';

export const internalRouter = Router();

internalRouter.post('/events', internalOnly, validateEventIngest, notificationController.ingestEvent);

