import { holdRepository } from '../repositories/hold.repository.js';
import { availabilityService } from './availability.service.js';

export class HoldExpiryWorker {
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  start(intervalMs = 15000): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.runCycle(), intervalMs);
    this.timer.unref();
    console.log(`[availability-service:worker] HoldExpiryWorker started (interval: ${intervalMs}ms)`);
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

    try {
      const expiredList = await holdRepository.findExpiredHolds(50);
      for (const hold of expiredList) {
        try {
          await availabilityService.releaseSeatHold(hold.bookingId, 'EXPIRED');
          console.log(`[availability-service:worker] Expired hold released for booking: ${hold.bookingId}`);
        } catch (err) {
          console.error(`[availability-service:worker] Failed releasing hold for ${hold.bookingId}:`, err);
        }
      }
    } catch (err) {
      console.error('[availability-service:worker] HoldExpiryWorker cycle error:', err);
    } finally {
      this.running = false;
    }
  }
}

export const holdExpiryWorker = new HoldExpiryWorker();

