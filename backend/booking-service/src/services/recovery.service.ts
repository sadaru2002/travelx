import { bookingRepository } from '../repositories/booking.repository.js';
import { internalFetch } from '@travelx/contracts';
import { config } from '../config/environment.js';
import type { BookingService } from './booking.service.js';

export class FaultRecoveryService {
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(private getBookingService: () => BookingService) {}

  start(intervalMs = config.recoveryIntervalMs): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.runCycle(), intervalMs);
    this.timer.unref();
    console.log(`[booking-service:recovery] FaultRecoveryService started (interval: ${intervalMs}ms)`);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async runCycle(): Promise<void> {
    if (this.running) return;
    this.running = true;

    const bookingService = this.getBookingService();

    try {
      // 1. Recover in-flight state transitions
      const inFlight = await bookingRepository.findInFlight(50);
      for (const booking of inFlight) {
        try {
          await bookingService.completeDecision(booking);
          console.log(`[booking-service:recovery] Recovered in-flight booking: ${booking._id}`);
        } catch (err) {
          console.error(`[booking-service:recovery] Recovery failed for ${booking._id}:`, err);
        }
      }

      // 2. Expire old pending bookings whose time-limited hold elapsed
      const expiredList = await bookingRepository.findExpiredPending(50);
      for (const booking of expiredList) {
        try {
          const releaseUrl = `${config.availabilityUrl}/internal/holds/${booking._id}/release`;
          await internalFetch(releaseUrl, {
            method: 'POST',
            serviceKey: config.serviceKey,
            body: { reason: 'EXPIRED' }
          });

          await bookingService.transitionStatus(
            booking._id.toString(),
            'PENDING',
            'EXPIRED',
            `Your pending reservation for ${booking.tourTitle} has expired.`
          );
          console.log(`[booking-service:recovery] Expired pending booking: ${booking._id}`);
        } catch (err) {
          console.error(`[booking-service:recovery] Hold expiry transition failed for ${booking._id}:`, err);
        }
      }

      // 3. Clean up abandoned bookings stuck in CREATING state
      const abandoned = await bookingRepository.findAbandonedCreating(30);
      for (const booking of abandoned) {
        try {
          const releaseUrl = `${config.availabilityUrl}/internal/holds/${booking._id}/release`;
          // Only finalize a failed booking after confirming any held seats are released.
          await internalFetch(releaseUrl, {
            method: 'POST',
            serviceKey: config.serviceKey,
            body: { reason: 'RELEASED' }
          });
          await bookingService.transitionStatus(
            booking._id.toString(),
            'CREATING',
            'FAILED',
            `Your reservation request for ${booking.tourTitle} could not be completed.`
          );
        } catch (err) {
          console.error(`[booking-service:recovery] Abandoned cleanup failed for ${booking._id}:`, err);
        }
      }
    } catch (err) {
      console.error('[booking-service:recovery] Recovery cycle error:', err);
    } finally {
      this.running = false;
    }
  }
}

