import express, { Express } from 'express';
import cookieParser from 'cookie-parser';
import { helmetMiddleware, csrfProtection } from './middleware/security.middleware.js';
import { corsMiddleware } from './middleware/cors.middleware.js';
import { rateLimiter } from './middleware/rate-limit.middleware.js';
import { gatewayRouter } from './routes/gateway.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');

  // Security & parsing middleware
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  const tourJson = express.json({ limit: '750kb' });
  app.post('/api/operator/tours', tourJson);
  app.patch('/api/operator/tours/:id', tourJson);
  app.use(express.json({ limit: '40kb' }));
  app.use(cookieParser());
  app.use(csrfProtection);
  app.use(rateLimiter);

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ service: 'api-gateway', status: 'ok', timestamp: new Date().toISOString() });
  });

  // Mount API Gateway routes under /api
  app.use('/api', gatewayRouter);

  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found', code: 'NOT_FOUND' }));

  // Global error handler
  app.use(errorHandler);

  return app;
}

