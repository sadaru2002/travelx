/**
 * Domain Invariants & Rules for TravelX
 * ITS4243 Microservices and Cloud Computing
 */

export type UserRole = 'traveler' | 'operator' | 'admin';

export type BookingStatus =
  | 'CREATING'
  | 'PENDING'
  | 'CONFIRMING'
  | 'CONFIRMED'
  | 'DECLINING'
  | 'DECLINED'
  | 'CANCELLING'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'FAILED'
  | 'NEEDS_REVIEW';

export type HoldStatus = 'HELD' | 'COMMITTED' | 'RELEASED' | 'EXPIRED';

export type DepartureStatus = 'OPEN' | 'CLOSED';

export const TOUR_CATEGORIES = [
  'Safari',
  'Hiking',
  'Culture',
  'City Tour',
  'Water Activity',
  'Adventure',
  'Other'
] as const;

export type TourCategory = (typeof TOUR_CATEGORIES)[number];

/**
 * Calculates remaining available seats for a specific departure.
 * Available = Capacity - Held - Confirmed
 */
export function availableSeats(capacity: number, held: number, confirmed: number): number {
  return Math.max(0, capacity - held - confirmed);
}

/**
 * Evaluates whether a requested number of seats can be held.
 * Seats must be a positive safe integer and remaining capacity must be sufficient.
 */
export function canReserve(capacity: number, held: number, confirmed: number, requested: number): boolean {
  if (!Number.isSafeInteger(requested) || requested <= 0) {
    return false;
  }
  return availableSeats(capacity, held, confirmed) >= requested;
}

/**
 * Business Rule 5.4: Operator may only confirm or decline a booking while
 * it is in PENDING status and its time-limited seat hold has not expired.
 */
export function canOperatorDecide(status: string, expiresAt: Date | string | undefined, now: Date = new Date()): boolean {
  if (status !== 'PENDING' || !expiresAt) {
    return false;
  }
  const expiry = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  return expiry.getTime() > now.getTime();
}

/**
 * Business Rule: A booking can be cancelled by traveler or operator only if
 * its status is PENDING or CONFIRMED and the departure has not already occurred.
 */
export function canCancelBooking(status: string, departureAt: Date | string, now: Date = new Date()): boolean {
  if (!['PENDING', 'CONFIRMED'].includes(status)) {
    return false;
  }
  const departureDate = departureAt instanceof Date ? departureAt : new Date(departureAt);
  return departureDate.getTime() > now.getTime();
}

