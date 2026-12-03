import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { config } from './config/environment.js';

const app = createApp();

connectDatabase('travelx_catalog')
  .then(() => {
    app.listen(config.port, () => {
      console.log(`[tour-service] Running on port ${config.port}`);
    });
  })
  .catch((err) => {
    console.error('[tour-service] Failed to start server:', err);
    process.exit(1);
  });

