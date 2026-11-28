import { describe, it, expect } from 'vitest';
import {
  availableSeats,
  canReserve,
  canOperatorDecide,
  canCancelBooking
} from '../src/domain.js';

describe('Domain Rules - Inventory Invariants', () => {
  it('correctly calculates available seats', () => {
    expect(availableSeats(20, 5, 10)).toBe(5);
    expect(availableSeats(10, 0, 0)).toBe(10);
    expect(availableSeats(10, 5, 5)).toBe(0);
    expect(availableSeats(10, 8, 4)).toBe(0); // Never negative
  });

  it('evaluates seat reservation eligibility strictly', () => {
    expect(canReserve(10, 2, 3, 5)).toBe(true);
    expect(canReserve(10, 2, 3, 6)).toBe(false);
    expect(canReserve(10, 0, 0, 0)).toBe(false);
    expect(canReserve(10, 0, 0, -2)).toBe(false);
    expect(canReserve(10, 0, 0, 2.5)).toBe(false);
  });
});

describe('Domain Rules - Reservation State Transitions', () => {
  const now = new Date('2026-11-09T12:00:00.000Z');
  const futureExpiry = new Date('2026-11-09T12:30:00.000Z');
  const pastExpiry = new Date('2026-11-09T11:30:00.000Z');
  const futureDeparture = new Date('2026-11-15T09:00:00.000Z');
  const pastDeparture = new Date('2026-11-08T09:00:00.000Z');

  it('permits operator decision only while pending and hold is unexpired', () => {
    expect(canOperatorDecide('PENDING', futureExpiry, now)).toBe(true);
    expect(canOperatorDecide('PENDING', pastExpiry, now)).toBe(false);
    expect(canOperatorDecide('CONFIRMED', futureExpiry, now)).toBe(false);
    expect(canOperatorDecide('DECLINED', futureExpiry, now)).toBe(false);
    expect(canOperatorDecide('PENDING', undefined, now)).toBe(false);
  });

  it('allows cancellation only for pending or confirmed future departures', () => {
    expect(canCancelBooking('PENDING', futureDeparture, now)).toBe(true);
    expect(canCancelBooking('CONFIRMED', futureDeparture, now)).toBe(true);
    expect(canCancelBooking('DECLINED', futureDeparture, now)).toBe(false);
    expect(canCancelBooking('CANCELLED', futureDeparture, now)).toBe(false);
    expect(canCancelBooking('CONFIRMED', pastDeparture, now)).toBe(false);
  });
});

