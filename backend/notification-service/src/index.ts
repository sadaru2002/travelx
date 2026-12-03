import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { config } from './config/environment.js';

const app = createApp();

connectDatabase('travelx_notification')
  .then(() => {
    app.listen(config.port, () => {
      console.log(`[notification-service] Running on port ${config.port}`);
    });
  })
  .catch((err) => {
    console.error('[notification-service] Failed to start server:', err);
    process.exit(1);
  });

