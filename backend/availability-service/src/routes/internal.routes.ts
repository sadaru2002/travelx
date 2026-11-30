import { Router } from 'express';
import { availabilityController } from '../controllers/availability.controller.js';
import { validateCreateHold, validateReleaseHold } from '../validators/availability.validator.js';
import { internalOnly } from '../middleware/auth.middleware.js';

export const internalRouter = Router();

internalRouter.get('/departures/:id', internalOnly, availabilityController.getInternalDeparture);
internalRouter.get('/tours/:tourId/has-departures', internalOnly, availabilityController.hasUpcomingDeparture);
internalRouter.post('/holds', internalOnly, validateCreateHold, availabilityController.createInternalHold);
internalRouter.post('/holds/:bookingId/commit', internalOnly, availabilityController.commitInternalHold);
internalRouter.post('/holds/:bookingId/release', internalOnly, validateReleaseHold, availabilityController.releaseInternalHold);

