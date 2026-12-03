import express, { Express } from 'express';
import { notificationRouter } from './routes/notification.routes.js';
import { internalRouter } from './routes/internal.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ service: 'notification-service', status: 'ok', timestamp: new Date().toISOString() });
  });

  // Mount routes
  app.use('/notifications', notificationRouter);
  app.use('/internal', internalRouter);

  // Global error handler
  app.use(errorHandler);

  return app;
}

