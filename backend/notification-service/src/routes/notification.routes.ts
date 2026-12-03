import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

export const notificationRouter = Router();

notificationRouter.get('/', authenticate, notificationController.getMyNotifications);
notificationRouter.post('/:id/read', authenticate, notificationController.markAsRead);

