import { notificationRepository } from '../repositories/notification.repository.js';
import { NotificationIngestDTO } from '@travelx/contracts';

export class NotificationConsumer {
  async processEvent(event: NotificationIngestDTO): Promise<void> {
    console.log(`[notification-service:consumer] Processing event ${event.eventId} for user ${event.userId}: ${event.type}`);

    // Idempotent insertion using upsert on eventId
    await notificationRepository.upsertEvent({
      eventId: event.eventId,
      userId: event.userId,
      type: event.type,
      message: event.message,
      bookingId: event.bookingId
    });

    // This MVP provides in-app notifications; no email/SMS delivery is claimed.
    console.log(`[notification-service:channel] Stored in-app notification for user ${event.userId}`);
  }
}

export const notificationConsumer = new NotificationConsumer();

