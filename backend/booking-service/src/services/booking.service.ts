import mongoose from 'mongoose';
import {
  ApiError,
  BookingDTO,
  BookingStatus,
  canOperatorDecide,
  canCancelBooking,
  internalFetch
} from '@travelx/contracts';
import { bookingRepository, BookingRepository } from '../repositories/booking.repository.js';
import { outboxRepository, OutboxRepository } from '../repositories/outbox.repository.js';
import { IBooking } from '../models/booking.model.js';
import { config } from '../config/environment.js';
import { createOutboxEvent } from '../events/booking.events.js';
import { FaultRecoveryService } from './recovery.service.js';

export class BookingService {
  public recoveryService: FaultRecoveryService;

  constructor(
    private bookingRepo: BookingRepository = bookingRepository,
    private outboxRepo: OutboxRepository = outboxRepository
  ) {
    this.recoveryService = new FaultRecoveryService(() => this);
  }

  toBookingDTO(b: IBooking): BookingDTO {
    return {
      id: b._id.toString(),
      travelerId: b.travelerId,
      operatorId: b.operatorId,
      tourId: b.tourId,
      departureId: b.departureId,
      seats: b.seats,
      totalPrice: b.totalPrice,
      tourTitle: b.tourTitle,
      departureDate: b.departureDate.toISOString(),
      status: b.status,
      idempotencyKey: b.idempotencyKey,
      expiresAt: b.expiresAt?.toISOString(),
      lastError: b.lastError,
      createdAt: b.createdAt?.toISOString(),
      updatedAt: b.updatedAt?.toISOString()
    };
  }

  /**
   * Atomic state change & Outbox event generation in one MongoDB transaction
   */
  async transitionStatus(
    bookingId: string,
    from: BookingStatus,
    to: BookingStatus,
    message: string
  ): Promise<IBooking> {
    let updated: IBooking | null = null;
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        updated = await this.bookingRepo.transitionStatus(bookingId, from, to, session);
        if (!updated) {
          throw ApiError.conflict('Booking status was modified concurrently; please refresh and try again');
        }

        const outboxData = createOutboxEvent(updated, to, message);
        await this.outboxRepo.createEvent(outboxData, session);
      });
    } finally {
      await session.endSession();
    }

    if (!updated) {
      throw ApiError.internal('Booking state transition failed');
    }

    return updated;
  }

  /**
   * Scenario 5.3: Traveler Submits a Capacity-Aware Booking
   */
  async createBooking(
    travelerId: string,
    data: { tourId: string; departureId: string; seats: number; idempotencyKey: string }
  ): Promise<{ booking: BookingDTO; isDuplicate: boolean }> {
    // 1. Check idempotency
    const existing = await this.bookingRepo.findByIdempotency(travelerId, data.idempotencyKey);
    if (existing) {
      if (existing.tourId !== data.tourId || existing.departureId !== data.departureId || existing.seats !== data.seats) {
        throw ApiError.conflict('This booking request key was already used for different booking details');
      }
      if (existing.status === 'CREATING' || existing.status === 'FAILED') {
        throw ApiError.conflict('This booking request is still being resolved. Please check your reservations before retrying.');
      }
      return { booking: this.toBookingDTO(existing), isDuplicate: true };
    }

    // 2. Query tour & departure details across services
    const [tourRes, departureRes] = await Promise.all([
      internalFetch<{ tour: { _id: string; operatorId: string; title: string; price: number; published: boolean } }>(
        `${config.tourUrl}/internal/tours/${data.tourId}`,
        { serviceKey: config.serviceKey }
      ),
      internalFetch<{ departure: { _id: string; tourId: string; startsAt: string; status: string } }>(
        `${config.availabilityUrl}/internal/departures/${data.departureId}`,
        { serviceKey: config.serviceKey }
      )
    ]);

    const tour = tourRes.tour;
    const departure = departureRes.departure;

    if (!tour.published || departure.tourId !== data.tourId || departure.status !== 'OPEN') {
      throw ApiError.conflict('The selected tour departure is not currently bookable');
    }

    const departureDate = new Date(departure.startsAt);
    if (departureDate.getTime() <= Date.now()) {
      throw ApiError.badRequest('Cannot book past departure schedules');
    }

    // 3. Create initial CREATING booking record
    const totalPrice = tour.price * data.seats;
    let booking: IBooking;
    try {
      booking = await this.bookingRepo.create({
        travelerId,
        operatorId: tour.operatorId,
        tourId: data.tourId,
        departureId: data.departureId,
        seats: data.seats,
        totalPrice,
        tourTitle: tour.title,
        departureDate,
        status: 'CREATING',
        idempotencyKey: data.idempotencyKey
      });
    } catch (err) {
      if ((err as { code?: number }).code !== 11000) throw err;
      // Another concurrent request claimed the key: never allocate a second hold.
      const previous = await this.bookingRepo.findByIdempotency(travelerId, data.idempotencyKey);
      if (previous && previous.tourId === data.tourId && previous.departureId === data.departureId &&
          previous.seats === data.seats && !['CREATING', 'FAILED'].includes(previous.status)) {
        return { booking: this.toBookingDTO(previous), isDuplicate: true };
      }
      throw ApiError.conflict('This booking request is already in progress or has changed');
    }

    const bookingId = booking._id.toString();

    // 4. Request seat hold from availability-service
    try {
      const holdRes = await internalFetch<{ hold: { expiresAt: string } }>(
        `${config.availabilityUrl}/internal/holds`,
        {
          method: 'POST',
          serviceKey: config.serviceKey,
          body: {
            bookingId,
            departureId: data.departureId,
            seats: data.seats
          }
        }
      );

      booking.expiresAt = new Date(holdRes.hold.expiresAt);
      await booking.save();

      // Transition to PENDING atomically saving Outbox event
      const confirmedPending = await this.transitionStatus(
        bookingId,
        'CREATING',
        'PENDING',
        `We received your booking request for ${tour.title} (${data.seats} seat${data.seats > 1 ? 's' : ''}).`
      );

      return { booking: this.toBookingDTO(confirmedPending), isDuplicate: false };
    } catch (err) {
      // Rollback: try to release hold if it was established
      try {
        await internalFetch(`${config.availabilityUrl}/internal/holds/${bookingId}/release`, {
          method: 'POST',
          serviceKey: config.serviceKey,
          body: { reason: 'RELEASED' }
        });
      } catch (releaseError) {
        // Retry through the expiry/recovery workers; retain error for diagnosis.
        console.error('[booking-service] Seat hold cleanup could not be confirmed:', releaseError);
      }

      await this.bookingRepo.recordError(
        bookingId,
        'CREATING',
        err instanceof Error ? err.message : 'Reservation setup failed'
      );

      throw err;
    }
  }

  async getTravelerBookings(travelerId: string): Promise<BookingDTO[]> {
    const list = await this.bookingRepo.findByTraveler(travelerId);
    return list.map((b) => this.toBookingDTO(b));
  }

  async getOperatorBookings(operatorId: string): Promise<BookingDTO[]> {
    const list = await this.bookingRepo.findByOperator(operatorId);
    return list.map((b) => this.toBookingDTO(b));
  }

  /**
   * Scenario 5.4: Operator Confirms or Declines a Booking
   */
  async processOperatorDecision(
    operatorId: string,
    bookingId: string,
    decision: 'CONFIRM' | 'DECLINE'
  ): Promise<BookingDTO> {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      throw ApiError.notFound('Booking reservation not found');
    }

    if (booking.operatorId !== operatorId) {
      throw ApiError.forbidden('You are not authorized to decide on this operator booking');
    }

    if (!canOperatorDecide(booking.status, booking.expiresAt, new Date())) {
      throw ApiError.conflict('Only pending bookings with active, unexpired holds can be reviewed');
    }

    const targetTransitionalState: BookingStatus = decision === 'CONFIRM' ? 'CONFIRMING' : 'DECLINING';
    const claimed = await this.bookingRepo.claimStatus(bookingId, 'PENDING', targetTransitionalState);
    if (!claimed) {
      throw ApiError.conflict('Booking status changed concurrently');
    }

    try {
      await this.completeDecision(claimed);
    } catch (err) {
      await this.bookingRepo.recordError(
        bookingId,
        targetTransitionalState,
        err instanceof Error ? err.message : String(err)
      );
      throw err;
    }

    const refreshed = await this.bookingRepo.findById(bookingId);
    return this.toBookingDTO(refreshed!);
  }

  /**
   * Traveler or Operator cancels booking
   */
  async cancelBooking(userId: string, userRole: string, bookingId: string): Promise<BookingDTO> {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      throw ApiError.notFound('Booking reservation not found');
    }

    if (userRole === 'traveler' && booking.travelerId !== userId) {
      throw ApiError.forbidden('You do not own this reservation');
    }
    if (userRole === 'operator' && booking.operatorId !== userId) {
      throw ApiError.forbidden('You are not authorized to cancel this booking');
    }

    if (!canCancelBooking(booking.status, booking.departureDate, new Date())) {
      throw ApiError.conflict('This booking cannot be cancelled (departure in the past or invalid state)');
    }

    const claimed = await this.bookingRepo.claimStatus(bookingId, booking.status, 'CANCELLING');
    if (!claimed) {
      throw ApiError.conflict('Booking status changed concurrently');
    }

    try {
      await this.completeDecision(claimed);
    } catch (err) {
      await this.bookingRepo.recordError(
        bookingId,
        'CANCELLING',
        err instanceof Error ? err.message : String(err)
      );
      throw err;
    }

    const refreshed = await this.bookingRepo.findById(bookingId);
    return this.toBookingDTO(refreshed!);
  }

  /**
   * Completes in-flight states (CONFIRMING, DECLINING, CANCELLING)
   */
  async completeDecision(booking: IBooking): Promise<void> {
    const id = booking._id.toString();

    if (booking.status === 'CONFIRMING') {
      await internalFetch(`${config.availabilityUrl}/internal/holds/${id}/commit`, {
        method: 'POST',
        serviceKey: config.serviceKey
      });

      await this.transitionStatus(
        id,
        'CONFIRMING',
        'CONFIRMED',
        `Your reservation for ${booking.tourTitle} has been CONFIRMED by the operator!`
      );
    } else if (booking.status === 'DECLINING') {
      await internalFetch(`${config.availabilityUrl}/internal/holds/${id}/release`, {
        method: 'POST',
        serviceKey: config.serviceKey,
        body: { reason: 'RELEASED' }
      });

      await this.transitionStatus(
        id,
        'DECLINING',
        'DECLINED',
        `Your booking request for ${booking.tourTitle} was declined by the operator.`
      );
    } else if (booking.status === 'CANCELLING') {
      await internalFetch(`${config.availabilityUrl}/internal/holds/${id}/release`, {
        method: 'POST',
        serviceKey: config.serviceKey,
        body: { reason: 'RELEASED' }
      });

      await this.transitionStatus(
        id,
        'CANCELLING',
        'CANCELLED',
        `Your reservation for ${booking.tourTitle} has been cancelled.`
      );
    }
  }
}

export const bookingService = new BookingService();

