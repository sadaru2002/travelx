import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotificationService } from '../services/notification.service.js';
import { NotificationRepository } from '../repositories/notification.repository.js';

describe('NotificationService Unit Tests', () => {
  let notificationService: NotificationService;
  let mockNotifRepo: NotificationRepository;

  beforeEach(() => {
    mockNotifRepo = {
      findByUser: vi.fn(),
      markAsRead: vi.fn(),
      upsertEvent: vi.fn(),
      findByEventId: vi.fn()
    } as unknown as NotificationRepository;

    notificationService = new NotificationService(mockNotifRepo);
  });

  it('maps notification documents to DTOs', async () => {
    vi.spyOn(mockNotifRepo, 'findByUser').mockResolvedValue([
      {
        _id: '507f1f77bcf86cd799439011',
        eventId: 'evt-001',
        userId: 'user-123',
        type: 'booking.confirmed',
        message: 'Your booking has been confirmed',
        bookingId: 'book-999',
        createdAt: new Date(),
        updatedAt: new Date()
      } as any
    ]);

    const result = await notificationService.getUserNotifications('user-123');
    expect(result).toHaveLength(1);
    expect(result[0].eventId).toBe('evt-001');
    expect(result[0].type).toBe('booking.confirmed');
  });

  it('marks notification as read successfully', async () => {
    vi.spyOn(mockNotifRepo, 'markAsRead').mockResolvedValue(true);

    const ok = await notificationService.markNotificationAsRead('507f1f77bcf86cd799439011', 'user-123');
    expect(ok).toBe(true);
  });
});

