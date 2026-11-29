import express, { Express } from 'express';
import { bookingRouter } from './routes/booking.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '30kb' }));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ service: 'booking-service', status: 'ok', timestamp: new Date().toISOString() });
  });

  // Mount routes
  app.use('/bookings', bookingRouter);

  // Global error handler
  app.use(errorHandler);

  return app;
}

