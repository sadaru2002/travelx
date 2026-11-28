import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { availableSeats, canReserve, canOperatorDecide, canCancelBooking } from '../shared/contracts/src/domain.ts';

describe('Core booking invariants — dependency-free smoke checks', () => {
  it('never reports negative seats, and refuses over-capacity holds', () => {
    assert.equal(availableSeats(10, 6, 5), 0);
    assert.equal(availableSeats(20, 5, 4), 11);
    assert.equal(canReserve(20, 5, 4, 11), true);
    assert.equal(canReserve(20, 5, 4, 12), false);
    assert.equal(canReserve(20, 0, 0, 0), false);
    assert.equal(canReserve(20, 0, 0, 2.5), false);
  });
  it('allows operator decisions only before a pending hold expires', () => {
    const now = new Date('2026-11-20T10:00:00Z');
    assert.equal(canOperatorDecide('PENDING', '2026-11-20T10:20:00Z', now), true);
    assert.equal(canOperatorDecide('PENDING', '2026-11-20T09:50:00Z', now), false);
    assert.equal(canOperatorDecide('CONFIRMED', '2026-11-20T10:20:00Z', now), false);
  });
  it('prevents cancellations for invalid states or past departures', () => {
    const now = new Date('2026-11-20T10:00:00Z');
    assert.equal(canCancelBooking('CONFIRMED','2026-12-01T10:00:00Z',now), true);
    assert.equal(canCancelBooking('PENDING','2026-12-01T10:00:00Z',now), true);
    assert.equal(canCancelBooking('DECLINED','2026-12-01T10:00:00Z',now), false);
    assert.equal(canCancelBooking('CONFIRMED','2026-11-01T10:00:00Z',now), false);
  });
});
