import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TourService } from '../services/tour.service.js';
import { TourRepository } from '../repositories/tour.repository.js';

describe('TourService Unit Tests', () => {
  let tourService: TourService;
  let mockTourRepo: TourRepository;

  beforeEach(() => {
    mockTourRepo = {
      findPublishedTours: vi.fn(),
      findById: vi.fn(),
      findPublishedById: vi.fn(),
      findByOperator: vi.fn(),
      create: vi.fn(),
      updateByOperator: vi.fn(),
      publish: vi.fn()
    } as unknown as TourRepository;

    tourService = new TourService(mockTourRepo);
  });

  it('filters published tours successfully', async () => {
    vi.spyOn(mockTourRepo, 'findPublishedTours').mockResolvedValue([
      {
        _id: '507f1f77bcf86cd799439011',
        operatorId: 'user1',
        title: 'Ella Rock Hiking Trek',
        destination: 'Ella',
        meetingLocation: 'Ella Station',
        description: 'Guided sunrise hike with breathtaking valley views.',
        category: 'Hiking',
        durationHours: 3.5,
        price: 5000,
        currency: 'LKR',
        published: true,
        createdAt: new Date(),
        updatedAt: new Date()
      } as any
    ]);

    const result = await tourService.searchPublishedTours({ destination: 'Ella' });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Ella Rock Hiking Trek');
    expect(result[0].published).toBe(true);
  });

  it('throws 404 when tour is not found or unpublished', async () => {
    vi.spyOn(mockTourRepo, 'findPublishedById').mockResolvedValue(null);

    await expect(tourService.getPublishedTourById('507f1f77bcf86cd799439099')).rejects.toThrow(
      'Tour not found or not published'
    );
  });
});

