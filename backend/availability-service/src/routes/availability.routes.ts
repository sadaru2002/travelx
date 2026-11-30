import { Router } from 'express';
import { availabilityController } from '../controllers/availability.controller.js';
import { validateCreateDeparture } from '../validators/availability.validator.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

export const availabilityRouter = Router();

// Public routes
availabilityRouter.get('/departures', availabilityController.getDepartures);

// Operator protected routes
availabilityRouter.get('/operator/departures', authenticate, authorize('operator'), availabilityController.getOperatorDepartures);
availabilityRouter.post('/operator/departures', authenticate, authorize('operator'), validateCreateDeparture, availabilityController.createDeparture);

