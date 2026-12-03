import { notificationRepository, NotificationRepository } from '../repositories/notification.repository.js';
import { INotification } from '../models/notification.model.js';
import { NotificationDTO, NotificationIngestDTO, ApiError } from '@travelx/contracts';
import { notificationConsumer } from '../events/notification.consumer.js';

export class NotificationService {
  constructor(private notifRepo: NotificationRepository = notificationRepository) {}

  toNotificationDTO(n: INotification): NotificationDTO {
    return {
      id: n._id.toString(),
      eventId: n.eventId,
      userId: n.userId,
      type: n.type,
      message: n.message,
      bookingId: n.bookingId,
      readAt: n.readAt?.toISOString(),
      createdAt: n.createdAt?.toISOString(),
      updatedAt: n.updatedAt?.toISOString()
    };
  }

  async getUserNotifications(userId: string): Promise<NotificationDTO[]> {
    const list = await this.notifRepo.findByUser(userId);
    return list.map((n) => this.toNotificationDTO(n));
  }

  async markNotificationAsRead(id: string, userId: string): Promise<boolean> {
    const ok = await this.notifRepo.markAsRead(id, userId);
    if (!ok) {
      throw ApiError.notFound('Notification not found or already read');
    }
    return true;
  }

  async ingestInternalEvent(event: NotificationIngestDTO): Promise<void> {
    await notificationConsumer.processEvent(event);
  }
}

export const notificationService = new NotificationService();

