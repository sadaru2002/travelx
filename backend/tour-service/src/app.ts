import express, { Express } from 'express';
import { tourRouter } from './routes/tour.routes.js';
import { internalRouter } from './routes/internal.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  const tourJson = express.json({ limit: '750kb' });
  app.post('/operator/tours', tourJson);
  app.patch('/operator/tours/:id', tourJson);
  app.use(express.json({ limit: '30kb' }));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ service: 'tour-service', status: 'ok', timestamp: new Date().toISOString() });
  });

  // Mount routes
  app.use('/', tourRouter);
  app.use('/internal', internalRouter);

  // Global error handler
  app.use(errorHandler);

  return app;
}

