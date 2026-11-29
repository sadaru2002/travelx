import { OutboxModel, IOutbox } from '../models/outbox.model.js';
import { ClientSession } from 'mongoose';

export class OutboxRepository {
  async createEvent(
    data: {
      eventId: string;
      userId: string;
      type: string;
      message: string;
      bookingId: string;
    },
    session?: ClientSession
  ): Promise<IOutbox> {
    if (session) {
      const [record] = await OutboxModel.create([data], { session });
      return record;
    }
    return OutboxModel.create(data);
  }

  async findPending(limit = 30): Promise<IOutbox[]> {
    return OutboxModel.find({ publishedAt: { $exists: false } })
      .sort({ createdAt: 1 })
      .limit(limit)
      .exec();
  }

  async markPublished(id: string): Promise<void> {
    await OutboxModel.updateOne(
      { _id: id },
      { $set: { publishedAt: new Date() } }
    ).exec();
  }
}

export const outboxRepository = new OutboxRepository();

