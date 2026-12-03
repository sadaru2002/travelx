import { NotificationModel, INotification } from '../models/notification.model.js';

export class NotificationRepository {
  async findByUser(userId: string, limit = 50): Promise<INotification[]> {
    return NotificationModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  async markAsRead(id: string, userId: string): Promise<boolean> {
    const res = await NotificationModel.updateOne(
      { _id: id, userId },
      { $set: { readAt: new Date() } }
    ).exec();
    return res.modifiedCount === 1;
  }

  /**
   * Idempotent event ingestion: upsert by unique eventId
   */
  async upsertEvent(data: {
    eventId: string;
    userId: string;
    type: string;
    message: string;
    bookingId: string;
  }): Promise<void> {
    await NotificationModel.updateOne(
      { eventId: data.eventId },
      { $setOnInsert: data },
      { upsert: true }
    ).exec();
  }

  async findByEventId(eventId: string): Promise<INotification | null> {
    return NotificationModel.findOne({ eventId }).exec();
  }
}

export const notificationRepository = new NotificationRepository();

