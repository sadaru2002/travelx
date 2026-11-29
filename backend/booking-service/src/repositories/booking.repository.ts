import { BookingModel, IBooking } from '../models/booking.model.js';
import { ClientSession } from 'mongoose';
import { BookingStatus } from '@travelx/contracts';

export class BookingRepository {
  async findById(id: string, session?: ClientSession): Promise<IBooking | null> {
    const q = BookingModel.findById(id);
    if (session) q.session(session);
    return q.exec();
  }

  async findByIdempotency(travelerId: string, idempotencyKey: string): Promise<IBooking | null> {
    return BookingModel.findOne({ travelerId, idempotencyKey }).exec();
  }

  async findByTraveler(travelerId: string): Promise<IBooking[]> {
    return BookingModel.find({ travelerId }).sort({ createdAt: -1 }).limit(100).exec();
  }

  async findByOperator(operatorId: string): Promise<IBooking[]> {
    return BookingModel.find({
      operatorId,
      status: { $nin: ['CREATING', 'FAILED'] }
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .exec();
  }

  async create(data: Partial<IBooking>): Promise<IBooking> {
    return BookingModel.create(data);
  }

  async transitionStatus(
    bookingId: string,
    fromStatus: BookingStatus,
    toStatus: BookingStatus,
    session: ClientSession
  ): Promise<IBooking | null> {
    return BookingModel.findOneAndUpdate(
      { _id: bookingId, status: fromStatus },
      { $set: { status: toStatus }, $unset: { lastError: 1 } },
      { new: true, session }
    ).exec();
  }

  async claimStatus(
    bookingId: string,
    currentStatus: BookingStatus,
    transitionalStatus: BookingStatus
  ): Promise<IBooking | null> {
    return BookingModel.findOneAndUpdate(
      { _id: bookingId, status: currentStatus },
      { $set: { status: transitionalStatus } },
      { new: true }
    ).exec();
  }

  async recordError(bookingId: string, status: BookingStatus, errorMsg: string): Promise<void> {
    await BookingModel.updateOne(
      { _id: bookingId, status },
      { $set: { lastError: errorMsg } }
    ).exec();
  }

  async findInFlight(limit = 50): Promise<IBooking[]> {
    return BookingModel.find({
      status: { $in: ['CONFIRMING', 'DECLINING', 'CANCELLING'] }
    })
      .limit(limit)
      .exec();
  }

  async findExpiredPending(limit = 50): Promise<IBooking[]> {
    return BookingModel.find({
      status: 'PENDING',
      expiresAt: { $lt: new Date() }
    })
      .limit(limit)
      .exec();
  }

  async findAbandonedCreating(limit = 30): Promise<IBooking[]> {
    const twoMinutesAgo = new Date(Date.now() - 120000);
    return BookingModel.find({
      status: 'CREATING',
      createdAt: { $lt: twoMinutesAgo }
    })
      .limit(limit)
      .exec();
  }
}

export const bookingRepository = new BookingRepository();

