import { outboxRepository } from '../repositories/outbox.repository.js';
import { internalFetch } from '@travelx/contracts';
import { config } from '../config/environment.js';

export class OutboxDispatcher {
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  start(intervalMs = config.outboxIntervalMs): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.dispatchCycle(), intervalMs);
    this.timer.unref();
    console.log(`[booking-service:outbox] OutboxDispatcher started (interval: ${intervalMs}ms)`);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async dispatchCycle(): Promise<void> {
    if (this.running) return;
    this.running = true;

    try {
      const pendingMessages = await outboxRepository.findPending(30);

      for (const msg of pendingMessages) {
        try {
          const endpoint = `${config.notificationUrl}/internal/events`;
          await internalFetch(endpoint, {
            method: 'POST',
            serviceKey: config.serviceKey,
            body: {
              eventId: msg.eventId,
              userId: msg.userId,
              type: msg.type,
              message: msg.message,
              bookingId: msg.bookingId
            }
          });

          await outboxRepository.markPublished(msg._id.toString());
          console.log(`[booking-service:outbox] Event dispatched: ${msg.type} (${msg.eventId})`);
        } catch (err) {
          console.error(`[booking-service:outbox] Failed delivering event ${msg.eventId}:`, err);
          // Break to avoid hammering an unavailable notification service
          break;
        }
      }
    } catch (err) {
      console.error('[booking-service:outbox] Dispatch cycle error:', err);
    } finally {
      this.running = false;
    }
  }
}

export const outboxDispatcher = new OutboxDispatcher();

