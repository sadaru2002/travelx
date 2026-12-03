import type { Request, Response, NextFunction } from 'express';
import { tourService, TourService } from '../services/tour.service.js';
import { ApiError, assertObjectId, TOUR_CATEGORIES } from '@travelx/contracts';

export class TourController {
  constructor(private service: TourService = tourService) {}

  searchTours = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q, destination, category } = req.query;
      for (const [key, value] of Object.entries({ q, destination, category })) {
        if (value !== undefined && (typeof value !== 'string' || value.length > 120)) {
          throw ApiError.badRequest(`Invalid ${key} search filter`);
        }
      }
      if (category && !TOUR_CATEGORIES.includes(category as typeof TOUR_CATEGORIES[number])) {
        throw ApiError.badRequest('Unknown tour category');
      }
      const tours = await this.service.searchPublishedTours({
        q: typeof q === 'string' ? q.trim() : undefined,
        destination: typeof destination === 'string' ? destination.trim() : undefined,
        category: typeof category === 'string' ? category : undefined
      });
      res.json({ tours });
    } catch (err) {
      next(err);
    }
  };

  getTourById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = assertObjectId(String(req.params['id']));
      const tour = await this.service.getPublishedTourById(id);
      res.json({ tour });
    } catch (err) {
      next(err);
    }
  };

  getOperatorTours = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const tours = await this.service.getOperatorTours(req.user.sub);
      res.json({ tours });
    } catch (err) {
      next(err);
    }
  };

  createTour = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const tour = await this.service.createTour(req.user.sub, req.body);
      res.status(201).json({ tour });
    } catch (err) {
      next(err);
    }
  };

  updateTour = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const id = assertObjectId(String(req.params['id']));
      const tour = await this.service.updateTour(id, req.user.sub, req.body);
      res.json({ tour });
    } catch (err) {
      next(err);
    }
  };

  publishTour = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const id = assertObjectId(String(req.params['id']));
      const tour = await this.service.publishTour(id, req.user.sub);
      res.json({ tour });
    } catch (err) {
      next(err);
    }
  };

  getInternalTour = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = assertObjectId(String(req.params['id']));
      const tour = await this.service.getInternalTour(id);
      res.json({ tour });
    } catch (err) {
      next(err);
    }
  };
}

export const tourController = new TourController();
