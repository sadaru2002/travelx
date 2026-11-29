import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller.js';
import { validateCreateBooking, validateOperatorDecision } from '../validators/booking.validator.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

export const bookingRouter = Router();

// Traveler routes
bookingRouter.post('/', authenticate, authorize('traveler'), validateCreateBooking, bookingController.createBooking);
bookingRouter.get('/mine', authenticate, authorize('traveler'), bookingController.getTravelerBookings);

// Operator routes
bookingRouter.get('/operator', authenticate, authorize('operator'), bookingController.getOperatorBookings);
bookingRouter.post('/:id/decision', authenticate, authorize('operator'), validateOperatorDecision, bookingController.operatorDecision);

// Traveler or Operator cancellation
bookingRouter.post('/:id/cancel', authenticate, authorize('traveler', 'operator'), bookingController.cancelBooking);

