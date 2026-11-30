import { DepartureModel, IDeparture } from '../models/departure.model.js';
import { Types, ClientSession } from 'mongoose';
import { ApiError } from '@travelx/contracts';

export class DepartureRepository {
  async findUpcomingByTour(tourId: string): Promise<IDeparture[]> {
    return DepartureModel.find({
      tourId,
      status: 'OPEN',
      startsAt: { $gt: new Date() }
    })
      .sort({ startsAt: 1 })
      .limit(50)
      .exec();
  }

  async findByOperatorAndTour(tourId: string, operatorId: string): Promise<IDeparture[]> {
    return DepartureModel.find({ tourId, operatorId }).sort({ startsAt: 1 }).exec();
  }

  async hasUpcomingDeparture(tourId: string): Promise<boolean> {
    const departure = await DepartureModel.exists({ tourId, status: 'OPEN', startsAt: { $gt: new Date() } });
    return departure !== null;
  }

  async findById(id: string): Promise<IDeparture | null> {
    return DepartureModel.findById(id).exec();
  }

  async create(data: Partial<IDeparture>): Promise<IDeparture> {
    return DepartureModel.create(data);
  }

  /**
   * Atomic conditional hold reservation:
   * Increments heldSeats only if (capacity - (heldSeats + confirmedSeats)) >= requestedSeats
   */
  async holdSeatsAtomic(
    departureId: string,
    seats: number,
    session: ClientSession
  ): Promise<IDeparture | null> {
    return DepartureModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(departureId),
        status: 'OPEN',
        startsAt: { $gt: new Date() },
        $expr: {
          $gte: [
            { $subtract: ['$capacity', { $add: ['$heldSeats', '$confirmedSeats'] }] },
            seats
          ]
        }
      },
      {
        $inc: { heldSeats: seats }
      },
      {
        new: true,
        session
      }
    ).exec();
  }

  /**
   * Atomic commit hold:
   * Decrements heldSeats, increments confirmedSeats
   */
  async commitSeatsAtomic(
    departureId: Types.ObjectId,
    seats: number,
    session: ClientSession
  ): Promise<void> {
    const result = await DepartureModel.updateOne(
      { _id: departureId, heldSeats: { $gte: seats } },
      { $inc: { heldSeats: -seats, confirmedSeats: seats } },
      { session }
    ).exec();
    if (result.modifiedCount !== 1) {
      throw ApiError.conflict('Seat inventory changed before confirmation');
    }
  }

  /**
   * Atomic release hold or confirmed seats
   */
  async releaseSeatsAtomic(
    departureId: Types.ObjectId,
    seats: number,
    wasCommitted: boolean,
    session: ClientSession
  ): Promise<void> {
    const result = await DepartureModel.updateOne(
      { _id: departureId, [wasCommitted ? 'confirmedSeats' : 'heldSeats']: { $gte: seats } },
      { $inc: wasCommitted ? { confirmedSeats: -seats } : { heldSeats: -seats } },
      { session }
    ).exec();
    if (result.modifiedCount !== 1) {
      throw ApiError.conflict('Seat inventory cannot be safely released');
    }
  }
}

export const departureRepository = new DepartureRepository();

