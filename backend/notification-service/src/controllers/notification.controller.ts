import type { Request, Response, NextFunction } from 'express';
import { notificationService, NotificationService } from '../services/notification.service.js';
import { ApiError, assertObjectId } from '@travelx/contracts';

export class NotificationController {
  constructor(private service: NotificationService = notificationService) {}

  getMyNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const notifications = await this.service.getUserNotifications(req.user.sub);
      res.json({ notifications });
    } catch (err) {
      next(err);
    }
  };

  markAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const id = assertObjectId(String(req.params['id']));
      await this.service.markNotificationAsRead(id, req.user.sub);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  };

  ingestEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.service.ingestInternalEvent(req.body);
      res.status(202).json({ accepted: true });
    } catch (err) {
      next(err);
    }
  };
}

export const notificationController = new NotificationController();
