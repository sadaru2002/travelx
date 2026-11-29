import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BookingService } from '../services/booking.service.js';
import { BookingRepository } from '../repositories/booking.repository.js';
import { OutboxRepository } from '../repositories/outbox.repository.js';

describe('BookingService Unit Tests', () => {
  let bookingService: BookingService;
  let mockBookingRepo: BookingRepository;
  let mockOutboxRepo: OutboxRepository;

  beforeEach(() => {
    mockBookingRepo = {
      findById: vi.fn(),
      findByIdempotency: vi.fn(),
      findByTraveler: vi.fn(),
      findByOperator: vi.fn(),
      create: vi.fn(),
      transitionStatus: vi.fn(),
      claimStatus: vi.fn(),
      recordError: vi.fn(),
      findInFlight: vi.fn(),
      findExpiredPending: vi.fn(),
      findAbandonedCreating: vi.fn()
    } as unknown as BookingRepository;

    mockOutboxRepo = {
      createEvent: vi.fn(),
      findPending: vi.fn(),
      markPublished: vi.fn()
    } as unknown as OutboxRepository;

    bookingService = new BookingService(mockBookingRepo, mockOutboxRepo);
  });

  it('correctly maps booking document to DTO', () => {
    const bookingDoc: any = {
      _id: '507f1f77bcf86cd799439011',
      travelerId: 'traveler1',
      operatorId: 'operator1',
      tourId: 'tour1',
      departureId: 'dep1',
      seats: 2,
      totalPrice: 12000,
      tourTitle: 'Sigiriya Cultural Trek',
      departureDate: new Date('2026-12-05T08:00:00Z'),
      status: 'PENDING',
      idempotencyKey: 'idemp-1234',
      expiresAt: new Date('2026-12-05T08:30:00Z'),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const dto = bookingService.toBookingDTO(bookingDoc);
    expect(dto.id).toBe('507f1f77bcf86cd799439011');
    expect(dto.status).toBe('PENDING');
    expect(dto.totalPrice).toBe(12000);
    expect(dto.seats).toBe(2);
  });

  it('returns existing booking when idempotency key is repeated', async () => {
    const existingDoc: any = {
      _id: '507f1f77bcf86cd799439011',
      travelerId: 'traveler1',
      operatorId: 'operator1',
      tourId: 'tour1',
      departureId: 'dep1',
      seats: 2,
      totalPrice: 12000,
      tourTitle: 'Sigiriya Cultural Trek',
      departureDate: new Date('2026-12-05T08:00:00Z'),
      status: 'PENDING',
      idempotencyKey: 'idemp-repeated',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    vi.spyOn(mockBookingRepo, 'findByIdempotency').mockResolvedValue(existingDoc);

    const result = await bookingService.createBooking('traveler1', {
      tourId: 'tour1',
      departureId: 'dep1',
      seats: 2,
      idempotencyKey: 'idemp-repeated'
    });

    expect(result.isDuplicate).toBe(true);
    expect(result.booking.id).toBe('507f1f77bcf86cd799439011');
  });
});

