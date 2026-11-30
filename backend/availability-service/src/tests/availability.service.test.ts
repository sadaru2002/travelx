import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AvailabilityService } from '../services/availability.service.js';
import { DepartureRepository } from '../repositories/departure.repository.js';
import { HoldRepository } from '../repositories/hold.repository.js';

describe('AvailabilityService Unit Tests', () => {
  let availabilityService: AvailabilityService;
  let mockDepartureRepo: DepartureRepository;
  let mockHoldRepo: HoldRepository;

  beforeEach(() => {
    mockDepartureRepo = {
      findUpcomingByTour: vi.fn(),
      findByOperatorAndTour: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      holdSeatsAtomic: vi.fn(),
      commitSeatsAtomic: vi.fn(),
      releaseSeatsAtomic: vi.fn()
    } as unknown as DepartureRepository;

    mockHoldRepo = {
      findByBookingId: vi.fn(),
      create: vi.fn(),
      markCommitted: vi.fn(),
      markReleasedOrExpired: vi.fn(),
      findExpiredHolds: vi.fn()
    } as unknown as HoldRepository;

    availabilityService = new AvailabilityService(mockDepartureRepo, mockHoldRepo);
  });

  it('correctly maps departure entity to DTO with calculated availableSeats', () => {
    const dep: any = {
      _id: '507f1f77bcf86cd799439011',
      tourId: 'tour123',
      operatorId: 'op123',
      startsAt: new Date('2026-12-01T10:00:00Z'),
      capacity: 25,
      heldSeats: 5,
      confirmedSeats: 10,
      status: 'OPEN',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const dto = availabilityService.toDepartureDTO(dep);
    expect(dto.capacity).toBe(25);
    expect(dto.heldSeats).toBe(5);
    expect(dto.confirmedSeats).toBe(10);
    expect(dto.availableSeats).toBe(10); // 25 - 5 - 10 = 10
  });

  it('throws 404 when departure does not exist', async () => {
    vi.spyOn(mockDepartureRepo, 'findById').mockResolvedValue(null);

    await expect(availabilityService.getDepartureById('507f1f77bcf86cd799439099')).rejects.toThrow(
      'Departure schedule not found'
    );
  });
});

