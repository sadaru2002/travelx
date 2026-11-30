import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { config } from './config/environment.js';
import { holdExpiryWorker } from './services/expiry.worker.js';

const app = createApp();

connectDatabase('travelx_availability')
  .then(() => {
    app.listen(config.port, () => {
      console.log(`[availability-service] Running on port ${config.port}`);
      // Start the background hold expiry worker
      holdExpiryWorker.start(10000);
    });
  })
  .catch((err) => {
    console.error('[availability-service] Failed to start server:', err);
    process.exit(1);
  });

