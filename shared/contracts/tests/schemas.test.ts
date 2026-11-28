import { describe, it, expect } from 'vitest';
import {
  RegisterSchema,
  LoginSchema,
  CreateTourSchema,
  CreateBookingSchema
} from '../src/schemas.js';

describe('Shared Schemas Validation', () => {
  it('validates user registration payload', () => {
    const valid = RegisterSchema.safeParse({
      name: 'Kasun Silva',
      email: 'kasun@example.com',
      password: 'password123',
      role: 'traveler'
    });
    expect(valid.success).toBe(true);

    const invalid = RegisterSchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
      role: 'superman'
    });
    expect(invalid.success).toBe(false);
  });

  it('validates tour creation payload', () => {
    const valid = CreateTourSchema.safeParse({
      title: 'Yala National Park Safari Adventure',
      destination: 'Yala',
      meetingLocation: 'Yala Gate 1',
      description: 'Experience majestic elephants and leopards on a morning game drive.',
      category: 'Safari',
      durationHours: 4,
      price: 15000,
      currency: 'LKR'
    });
    expect(valid.success).toBe(true);
  });

  it('validates booking creation payload with UUID idempotency key', () => {
    const valid = CreateBookingSchema.safeParse({
      tourId: '507f1f77bcf86cd799439011',
      departureId: '507f1f77bcf86cd799439012',
      seats: 2,
      idempotencyKey: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
    });
    expect(valid.success).toBe(true);

    const invalid = CreateBookingSchema.safeParse({
      tourId: 'invalid-id',
      departureId: 'invalid-id',
      seats: -1,
      idempotencyKey: 'not-a-uuid'
    });
    expect(invalid.success).toBe(false);
  });
});

