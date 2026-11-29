import type { Request, Response, NextFunction } from 'express';
import { bookingService, BookingService } from '../services/booking.service.js';
import { ApiError, assertObjectId } from '@travelx/contracts';

export class BookingController {
  constructor(private service: BookingService = bookingService) {}

  createBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const result = await this.service.createBooking(req.user.sub, req.body);
      res.status(result.isDuplicate ? 200 : 201).json(result);
    } catch (err) {
      next(err);
    }
  };

  getTravelerBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const bookings = await this.service.getTravelerBookings(req.user.sub);
      res.json({ bookings });
    } catch (err) {
      next(err);
    }
  };

  getOperatorBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const bookings = await this.service.getOperatorBookings(req.user.sub);
      res.json({ bookings });
    } catch (err) {
      next(err);
    }
  };

  operatorDecision = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const { decision } = req.body as { decision: 'CONFIRM' | 'DECLINE' };
      const id = assertObjectId(String(req.params['id']));
      const booking = await this.service.processOperatorDecision(
        req.user.sub,
        id,
        decision
      );
      res.json({ booking });
    } catch (err) {
      next(err);
    }
  };

  cancelBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const id = assertObjectId(String(req.params['id']));
      const booking = await this.service.cancelBooking(
        req.user.sub,
        req.user.role,
        id
      );
      res.json({ booking });
    } catch (err) {
      next(err);
    }
  };
}

export const bookingController = new BookingController();
