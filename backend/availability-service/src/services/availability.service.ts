import mongoose, { Types } from 'mongoose';
import {
  ApiError,
  DepartureDTO,
  HoldDTO,
  availableSeats,
  internalFetch
} from '@travelx/contracts';
import {
  departureRepository,
  DepartureRepository
} from '../repositories/departure.repository.js';
import {
  holdRepository,
  HoldRepository
} from '../repositories/hold.repository.js';
import { IDeparture } from '../models/departure.model.js';
import { IHold } from '../models/hold.model.js';
import { config } from '../config/environment.js';
import { availabilityEventEmitter } from '../events/availability.events.js';

export class AvailabilityService {
  constructor(
    private departureRepo: DepartureRepository = departureRepository,
    private holdRepo: HoldRepository = holdRepository
  ) {}

  toDepartureDTO(dep: IDeparture): DepartureDTO {
    const freeSeats = availableSeats(dep.capacity, dep.heldSeats, dep.confirmedSeats);
    return {
      id: dep._id.toString(),
      tourId: dep.tourId,
      operatorId: dep.operatorId,
      startsAt: dep.startsAt.toISOString(),
      capacity: dep.capacity,
      heldSeats: dep.heldSeats,
      confirmedSeats: dep.confirmedSeats,
      availableSeats: freeSeats,
      status: dep.status,
      createdAt: dep.createdAt?.toISOString(),
      updatedAt: dep.updatedAt?.toISOString()
    };
  }

  toHoldDTO(hold: IHold): HoldDTO {
    return {
      id: hold._id.toString(),
      bookingId: hold.bookingId,
      departureId: hold.departureId.toString(),
      seats: hold.seats,
      status: hold.status,
      expiresAt: hold.expiresAt.toISOString(),
      createdAt: hold.createdAt?.toISOString(),
      updatedAt: hold.updatedAt?.toISOString()
    };
  }

  async getUpcomingDeparturesByTour(tourId: string): Promise<DepartureDTO[]> {
    const list = await this.departureRepo.findUpcomingByTour(tourId);
    return list.map((d) => this.toDepartureDTO(d));
  }

  async getOperatorDepartures(tourId: string, operatorId: string): Promise<DepartureDTO[]> {
    const list = await this.departureRepo.findByOperatorAndTour(tourId, operatorId);
    return list.map((d) => this.toDepartureDTO(d));
  }

  async createDeparture(
    operatorId: string,
    data: { tourId: string; startsAt: string; capacity: number }
  ): Promise<DepartureDTO> {
    // Verify tour ownership with tour-service
    const tourUrl = `${config.tourUrl}/internal/tours/${data.tourId}`;
    try {
      const tourData = await internalFetch<{ tour: { operatorId: string } }>(tourUrl, {
        serviceKey: config.serviceKey
      });

      if (tourData.tour.operatorId !== operatorId) {
        throw ApiError.forbidden('You are not authorized to schedule departures for this tour');
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) throw err;
      throw ApiError.serviceUnavailable('Could not verify tour ownership with catalog service');
    }

    const departureTime = new Date(data.startsAt);
    if (departureTime.getTime() <= Date.now() + 3600000) {
      throw ApiError.badRequest('Departure time must be at least one hour in the future');
    }

    const departure = await this.departureRepo.create({
      tourId: data.tourId,
      operatorId,
      startsAt: departureTime,
      capacity: data.capacity,
      heldSeats: 0,
      confirmedSeats: 0,
      status: 'OPEN'
    });

    availabilityEventEmitter.emit({
      type: 'departure.created',
      departureId: departure._id.toString(),
      timestamp: new Date().toISOString()
    });

    return this.toDepartureDTO(departure);
  }

  async hasUpcomingDeparture(tourId: string): Promise<boolean> {
    return this.departureRepo.hasUpcomingDeparture(tourId);
  }

  async getDepartureById(departureId: string): Promise<DepartureDTO> {
    const dep = await this.departureRepo.findById(departureId);
    if (!dep) {
      throw ApiError.notFound('Departure schedule not found');
    }
    return this.toDepartureDTO(dep);
  }

  /**
   * Scenario 5.3: Atomic seat hold creation
   */
  async createSeatHold(bookingId: string, departureId: string, seats: number): Promise<HoldDTO> {
    const existing = await this.holdRepo.findByBookingId(bookingId);
    if (existing) {
      if (existing.departureId.toString() !== departureId || existing.seats !== seats) {
        throw ApiError.conflict('Seat hold request does not match the original booking');
      }
      if (existing.status === 'HELD' && existing.expiresAt > new Date()) {
        return this.toHoldDTO(existing);
      }
      throw ApiError.conflict('Booking already has an inactive or concluded seat hold');
    }

    let createdHold: IHold | null = null;
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Atomic increment of heldSeats with capacity guard
        const departure = await this.departureRepo.holdSeatsAtomic(departureId, seats, session);
        if (!departure) {
          throw ApiError.conflict(
            'Insufficient seats available or the requested departure is no longer bookable'
          );
        }

        const expiresAt = new Date(Date.now() + config.holdMinutes * 60000);
        createdHold = await this.holdRepo.create(
          {
            bookingId,
            departureId: new Types.ObjectId(departureId),
            seats,
            status: 'HELD',
            expiresAt
          },
          session
        );
      });
    } finally {
      await session.endSession();
    }

    if (!createdHold) {
      throw ApiError.internal('Seat hold could not be established');
    }

    availabilityEventEmitter.emit({
      type: 'hold.created',
      departureId,
      bookingId,
      seats,
      timestamp: new Date().toISOString()
    });

    return this.toHoldDTO(createdHold);
  }

  /**
   * Scenario 5.4: Atomic commit hold (HELD -> COMMITTED)
   */
  async commitSeatHold(bookingId: string): Promise<HoldDTO> {
    let committedHold: IHold | null = null;
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const existing = await this.holdRepo.findByBookingId(bookingId, session);
        if (!existing) {
          throw ApiError.notFound('Seat hold reservation not found');
        }

        if (existing.status === 'COMMITTED') {
          committedHold = existing;
          return;
        }

        if (existing.status !== 'HELD' || existing.expiresAt <= new Date()) {
          throw ApiError.conflict('Seat hold has expired or is in an invalid state for confirmation');
        }

        const updated = await this.holdRepo.markCommitted(existing._id as Types.ObjectId, session);
        if (!updated) {
          throw ApiError.conflict('Seat hold status changed concurrently');
        }

        // Move held seats to confirmed seats
        await this.departureRepo.commitSeatsAtomic(
          existing.departureId,
          existing.seats,
          session
        );

        committedHold = updated;
      });
    } finally {
      await session.endSession();
    }

    if (!committedHold) {
      throw ApiError.internal('Seat hold commit failed');
    }

    const committed = committedHold as IHold;
    availabilityEventEmitter.emit({
      type: 'hold.committed',
      departureId: committed.departureId.toString(),
      bookingId,
      seats: committed.seats,
      timestamp: new Date().toISOString()
    });

    return this.toHoldDTO(committed);
  }

  /**
   * Release hold or confirmed capacity (Scenario 5.4 rejection / cancellation)
   */
  async releaseSeatHold(
    bookingId: string,
    reason: 'RELEASED' | 'EXPIRED' = 'RELEASED'
  ): Promise<{ released: boolean }> {
    let released = false;
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const hold = await this.holdRepo.findByBookingId(bookingId, session);
        if (!hold) return;

        if (hold.status === 'RELEASED' || hold.status === 'EXPIRED') {
          return;
        }

        const wasCommitted = hold.status === 'COMMITTED';
        const modified = await this.holdRepo.markReleasedOrExpired(
          hold._id as Types.ObjectId,
          reason,
          hold.status,
          session
        );

        if (!modified) {
          throw ApiError.conflict('Hold status changed concurrently during release');
        }

        // Return seats back to open pool
        await this.departureRepo.releaseSeatsAtomic(
          hold.departureId,
          hold.seats,
          wasCommitted,
          session
        );

        released = true;
      });
    } finally {
      await session.endSession();
    }

    if (released) {
      availabilityEventEmitter.emit({
        type: reason === 'EXPIRED' ? 'hold.expired' : 'hold.released',
        departureId: '',
        bookingId,
        timestamp: new Date().toISOString()
      });
    }

    return { released };
  }
}

export const availabilityService = new AvailabilityService();

