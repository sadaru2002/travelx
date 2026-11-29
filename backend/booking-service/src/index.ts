import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { config } from './config/environment.js';
import { bookingService } from './services/booking.service.js';
import { outboxDispatcher } from './events/outbox.dispatcher.js';

const app = createApp();

connectDatabase('travelx_booking')
  .then(() => {
    app.listen(config.port, () => {
      console.log(`[booking-service] Running on port ${config.port}`);

      // Start background workers
      bookingService.recoveryService.start(config.recoveryIntervalMs);
      outboxDispatcher.start(config.outboxIntervalMs);
    });
  })
  .catch((err) => {
    console.error('[booking-service] Failed to start server:', err);
    process.exit(1);
  });

