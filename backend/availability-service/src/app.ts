import express, { Express } from 'express';
import { availabilityRouter } from './routes/availability.routes.js';
import { internalRouter } from './routes/internal.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ service: 'availability-service', status: 'ok', timestamp: new Date().toISOString() });
  });

  // Mount routes
  app.use('/', availabilityRouter);
  app.use('/internal', internalRouter);

  // Global error handler
  app.use(errorHandler);

  return app;
}

