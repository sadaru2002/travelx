import type { Request, Response, NextFunction } from 'express';
import {
  availabilityService,
  AvailabilityService
} from '../services/availability.service.js';
import { ApiError, assertObjectId } from '@travelx/contracts';

export class AvailabilityController {
  constructor(private service: AvailabilityService = availabilityService) {}

  getDepartures = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tourId = assertObjectId(String(req.query.tourId ?? ''), 'Tour ID');
      const departures = await this.service.getUpcomingDeparturesByTour(tourId);
      res.json({ departures });
    } catch (err) {
      next(err);
    }
  };

  getOperatorDepartures = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const tourId = assertObjectId(String(req.query.tourId ?? ''), 'Tour ID');
      const departures = await this.service.getOperatorDepartures(tourId, req.user.sub);
      res.json({ departures });
    } catch (err) {
      next(err);
    }
  };

  createDeparture = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const departure = await this.service.createDeparture(req.user.sub, req.body);
      res.status(201).json({ departure });
    } catch (err) {
      next(err);
    }
  };

  hasUpcomingDeparture = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tourId = assertObjectId(String(req.params['tourId']), 'Tour ID');
      const hasDepartures = await this.service.hasUpcomingDeparture(tourId);
      res.json({ hasDepartures });
    } catch (err) { next(err); }
  };

  getInternalDeparture = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = assertObjectId(String(req.params['id']));
      const departure = await this.service.getDepartureById(id);
      res.json({ departure });
    } catch (err) {
      next(err);
    }
  };

  createInternalHold = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { bookingId, departureId, seats } = req.body;
      const hold = await this.service.createSeatHold(bookingId, departureId, seats);
      res.status(201).json({ hold });
    } catch (err) {
      next(err);
    }
  };

  commitInternalHold = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bookingId = assertObjectId(String(req.params['bookingId']), 'Booking ID');
      const hold = await this.service.commitSeatHold(bookingId);
      res.json({ hold });
    } catch (err) {
      next(err);
    }
  };

  releaseInternalHold = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bookingId = assertObjectId(String(req.params['bookingId']), 'Booking ID');
      const reason = req.body.reason || 'RELEASED';
      const result = await this.service.releaseSeatHold(bookingId, reason);
      res.json({ result });
    } catch (err) {
      next(err);
    }
  };
}

export const availabilityController = new AvailabilityController();
