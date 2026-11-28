import { createApp } from './app.js';
import { config } from './config/environment.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`[api-gateway] Running on port ${config.port}`);
  console.log(`[api-gateway] Allowed CORS origins: ${config.allowedOrigins.join(', ')}`);
});

