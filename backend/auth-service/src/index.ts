import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { config } from './config/environment.js';

const app = createApp();

connectDatabase('travelx_auth')
  .then(() => {
    app.listen(config.port, () => {
      console.log(`[auth-service] Running on port ${config.port}`);
    });
  })
  .catch((err) => {
    console.error('[auth-service] Failed to start server:', err);
    process.exit(1);
  });

