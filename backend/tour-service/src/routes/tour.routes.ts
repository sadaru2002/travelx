import { Router } from 'express';
import { tourController } from '../controllers/tour.controller.js';
import { validateCreateTour, validateUpdateTour } from '../validators/tour.validator.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

export const tourRouter = Router();

// Public routes
tourRouter.get('/tours', tourController.searchTours);
tourRouter.get('/tours/:id', tourController.getTourById);

// Operator protected routes
tourRouter.get('/operator/tours', authenticate, authorize('operator'), tourController.getOperatorTours);
tourRouter.post('/operator/tours', authenticate, authorize('operator'), validateCreateTour, tourController.createTour);
tourRouter.patch('/operator/tours/:id', authenticate, authorize('operator'), validateUpdateTour, tourController.updateTour);
tourRouter.post('/operator/tours/:id/publish', authenticate, authorize('operator'), tourController.publishTour);

