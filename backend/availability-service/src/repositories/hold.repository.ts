import { HoldModel, IHold } from '../models/hold.model.js';
import { ClientSession, Types } from 'mongoose';

export class HoldRepository {
  async findByBookingId(bookingId: string, session?: ClientSession): Promise<IHold | null> {
    const q = HoldModel.findOne({ bookingId });
    if (session) q.session(session);
    return q.exec();
  }

  async create(
    data: {
      bookingId: string;
      departureId: Types.ObjectId;
      seats: number;
      status: 'HELD';
      expiresAt: Date;
    },
    session?: ClientSession
  ): Promise<IHold> {
    if (session) {
      const [hold] = await HoldModel.create([data], { session });
      return hold;
    }
    return HoldModel.create(data);
  }

  async markCommitted(holdId: Types.ObjectId, session: ClientSession): Promise<IHold | null> {
    return HoldModel.findOneAndUpdate(
      { _id: holdId, status: 'HELD', expiresAt: { $gt: new Date() } },
      { $set: { status: 'COMMITTED' } },
      { new: true, session }
    ).exec();
  }

  async markReleasedOrExpired(
    holdId: Types.ObjectId,
    status: 'RELEASED' | 'EXPIRED',
    currentStatus: 'HELD' | 'COMMITTED',
    session: ClientSession
  ): Promise<boolean> {
    const result = await HoldModel.updateOne(
      { _id: holdId, status: currentStatus },
      { $set: { status } },
      { session }
    ).exec();

    return result.modifiedCount === 1;
  }

  async findExpiredHolds(limit = 100): Promise<IHold[]> {
    return HoldModel.find({
      status: 'HELD',
      expiresAt: { $lte: new Date() }
    })
      .limit(limit)
      .exec();
  }
}

export const holdRepository = new HoldRepository();

